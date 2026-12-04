// Synthetic interop fixture only.
package main
import("bytes";"io";"os";"path/filepath";"filippo.io/age")
func must(e error){if e!=nil{panic(e)}}
func read(d,n string) []byte {b,e:=os.ReadFile(filepath.Join(d,n));must(e);return b}
func main(){
 if len(os.Args)!=2 {panic("expected temporary directory")}
 d:=os.Args[1]; pass:=read(d,"recovery");defer clear(pass)
 sid,e:=age.NewScryptIdentity(string(pass));must(e)
 pr,e:=age.Decrypt(bytes.NewReader(read(d,"identity.age")),sid);must(e)
 secret,e:=io.ReadAll(pr);must(e);defer clear(secret)
 id,e:=age.ParseHybridIdentity(string(secret));must(e)
 recipient,e:=age.ParseHybridRecipient(string(read(d,"recipient")));must(e)
 if id.Recipient().String()!=recipient.String(){panic("recipient mismatch")}
 original:=read(d,"original");defer clear(original)
 rd,e:=age.Decrypt(bytes.NewReader(read(d,"from-js.age")),id);must(e)
 got,e:=io.ReadAll(rd);must(e);defer clear(got)
 if !bytes.Equal(original,got){panic("JS to Go mismatch")}
 f,e:=os.OpenFile(filepath.Join(d,"from-go.age"),os.O_CREATE|os.O_TRUNC|os.O_WRONLY,0600);must(e)
 w,e:=age.Encrypt(f,recipient);must(e);_,e=w.Write(original);must(e);must(w.Close());must(f.Close())
}
