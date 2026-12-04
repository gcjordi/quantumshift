// Synthetic interoperability fixture. Never call with user files or secrets.
package main
import (
 "bytes"
 "io"
 "os"
 "path/filepath"
 "filippo.io/age"
)
func must(e error){if e!=nil{panic(e)}}
func read(d,n string) []byte {b,e:=os.ReadFile(filepath.Join(d,n));must(e);return b}
func main(){
 if len(os.Args)!=2 {panic("expected temporary directory")}
 d:=os.Args[1];p:=read(d,"pass");defer clear(p)
 original:=read(d,"original.der");defer clear(original)
 id,e:=age.NewScryptIdentity(string(p));must(e)
 plain,e:=age.Decrypt(bytes.NewReader(read(d,"from-js.age")),id);must(e)
 got,e:=io.ReadAll(plain);must(e);defer clear(got)
 if !bytes.Equal(got,original){panic("JS to Go mismatch")}
 recipient,e:=age.NewScryptRecipient(string(p));must(e);recipient.SetWorkFactor(18)
 f,e:=os.OpenFile(filepath.Join(d,"from-go.age"),os.O_CREATE|os.O_TRUNC|os.O_WRONLY,0600);must(e)
 w,e:=age.Encrypt(f,recipient);must(e)
 _,e=w.Write(original);must(e);must(w.Close());must(f.Close())
}
