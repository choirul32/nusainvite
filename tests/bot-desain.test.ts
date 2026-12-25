import test from 'node:test';
import assert from 'node:assert/strict';
import { tanganiUpdate, type BotDeps, type Update } from '../lib/bot/index.ts';
import { siapkanDb } from './bantu.ts';

/* Daftar desain di bot: puluhan desain harus tampil per halaman, dan tautan dari web hanya membuka desain yang diklik. */

const { db } = await siapkanDb();
const TAMU = 4321;
const ADMIN = 777;
type Tombol = { text: string; callback_data?: string; url?: string };
let pesan: { chat_id?: number; text?: string; reply_markup?: { inline_keyboard?: Tombol[][] } }[] = [];
const fetchImpl = (async (url: string, opt: { body: string }) => {
  if (/sendMessage|sendPhoto/.test(String(url))) pesan.push(JSON.parse(opt.body));
  return { ok: true, status: 200, json: async () => ({ ok: true, result: { message_id: 1 } }) } as never;
}) as never;
const deps: BotDeps = { db, appUrl: 'https://nusainvite.test', botToken: 'tkn', adminTgId: ADMIN, fetchImpl, paymentInfo: 'QRIS' };
let uid = 1;
const kirim = async (teks: string, dari = TAMU) => {
  pesan = [];
  const n = uid++;
  await tanganiUpdate(deps, { update_id: n, message: { message_id: n, chat: { id: dari }, from: { id: dari, first_name: 'Uji' }, text: teks } } as Update);
};
const tombol = () => pesan.flatMap((p) => (p.reply_markup?.inline_keyboard ?? []).flat());
const kartu = () => tombol().map((t) => t.callback_data).filter((d) => d?.startsWith('menu:/pilih '));

test('/template tampil per halaman dengan tombol ke halaman berikutnya dan ke web', async () => {
  await kirim('/template');
  const awal = kartu();
  assert.equal(awal.length, 5);
  assert.ok(tombol().some((t) => t.callback_data === 'menu:/template 2'));
  assert.ok(tombol().some((t) => t.url === 'https://nusainvite.test/#katalog'));
  await kirim('/template 2');
  assert.equal(kartu().length, 5);
  assert.ok(kartu().every((d) => !awal.includes(d)));
});

test('/template melewati halaman terakhir berhenti di halaman terakhir', async () => {
  await kirim('/template 999');
  assert.ok(kartu().length > 0);
  assert.ok(!tombol().some((t) => t.callback_data?.startsWith('menu:/template ')));
});

test('tautan "Pesan desain ini" dari web hanya menampilkan desain itu', async () => {
  await kirim('/start pesan-koran-pagi');
  assert.deepEqual(kartu(), ['menu:/pilih koran-pagi']);
  assert.ok(tombol().some((t) => t.text === 'Desain lainnya'));
});

test('tidak ada pesan yang melewati batas 4096 karakter Telegram di daftar admin', async () => {
  await kirim('/setpaket', ADMIN);
  assert.ok(pesan.length > 1);
  for (const p of pesan) assert.ok((p.text ?? '').length <= 4096);
});
