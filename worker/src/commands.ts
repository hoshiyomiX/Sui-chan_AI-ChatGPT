export const COMMANDS = [
  {command:'start',description:'Perkenalan dan panduan singkat'},
  {command:'new',description:'Mulai percakapan baru'},
  {command:'retry',description:'Coba lagi permintaan terakhir'},
  {command:'cancel',description:'Batalkan permintaan aktif'},
  {command:'persona',description:'Tentang Comet-chan'},
  {command:'reasoning',description:'Gunakan /reasoning <pesan> untuk penalaran mendalam'},
  {command:'settings',description:'Lihat pengaturan aktif'},
  {command:'usage',description:'Lihat pemakaian token'},
  {command:'help',description:'Bantuan'},
  {command:'help_group_chat',description:'Panduan penggunaan dalam grup'},
] as const;
export function resolveCommand(name:string):string {
  return name==='mode'?'persona':name==='balance'?'usage':name;
}
export function renderHelp():string {
  return COMMANDS.map(c=>`/${c.command}${c.command==='reasoning'?' <pesan>':''} – ${c.description}`).join('\n')+'\n\nSuara dan gambar belum tersedia. Pesan yang diedit diabaikan; kirim pesan baru, ya.';
}
