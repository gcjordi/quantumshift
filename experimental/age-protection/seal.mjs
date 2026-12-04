import {Encrypter} from 'age-encryption';
export async function sealKey(pkcs8,password){
  const e=new Encrypter();
  e.setPassphrase(password);
  e.setScryptWorkFactor(18);
  return e.encrypt(pkcs8);
}
