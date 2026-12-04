# QuantumShift 0.2.0 — private evaluation / avaluació privada / evaluación privada

## Català

**ALFA PRIVADA. No facis servir claus ni documents de producció o informació sensible.** No és una certificació FIPS, una auditoria independent ni una signatura qualificada eIDAS.

1. Descarrega el paquet únicament des del repositori privat autoritzat. Comprova l'empremta SHA-256 de `toolkit.html` contra la publicada al registre de l'execució de GitHub Actions. Un hash inclòs al mateix paquet només detecta corrupció accidental; no autentica l'origen per si sol.
2. Obre `toolkit.html` amb un navegador modern. L'aplicació és autocontinguda; no necessita CDN ni backend. Les proves automatitzades s'han fet amb HTTP loopback i desconnexió posterior. L'obertura directa des de fitxer i els dispositius mòbils físics encara s'han de validar.
3. Analitza claus públiques o certificats PEM i genera un pla de migració. No hi introdueixis claus privades. El resultat identifica estructures, no la confiança del certificat ni la seguretat global del sistema. Les claus clàssiques no es poden convertir en claus PQC equivalents: cal generar parelles independents.
4. Genera claus ML-KEM-768 o ML-DSA-65 en SPKI/PKCS#8, o una identitat híbrida age ML-KEM-768+X25519 específica per a fitxers. Desa la clau pública i la clau privada protegida. Desa el codi de recuperació de 64 caràcters per separat. No hi ha servei de recuperació.
5. Signa amb la clau ML-DSA-65 protegida i el codi; verifica el document original, la signatura separada i la clau pública. Una signatura vàlida no acredita la identitat. Xifra amb el destinatari age híbrid i desxifra amb la identitat protegida i el codi. Verifica la clau del destinatari per un canal independent. Límit inicial: 8 MiB del fitxer original.
6. Neteja la sessió i tanca el navegador. Els fitxers descarregats i els codis que hagis desat continuen existint; JavaScript no garanteix l'esborrament físic de memòria.

## Español

**ALFA PRIVADA. No uses claves o documentos de producción ni información sensible.** No es una certificación FIPS, una auditoría independiente ni una firma cualificada eIDAS.

1. Descarga el paquete únicamente del repositorio privado autorizado. Comprueba SHA-256 de `toolkit.html` contra el registro de GitHub Actions. Un hash incluido en el mismo paquete no autentica por sí solo el origen.
2. Abre `toolkit.html` en un navegador moderno. Es autocontenido, sin CDN ni backend. Las pruebas automatizadas utilizaron HTTP loopback y desconexión posterior; la apertura directa de archivo y móviles físicos quedan por validar.
3. Analiza claves públicas o certificados PEM y genera un plan. Nunca introduzcas claves privadas en el analizador. La identificación estructural no valida la confianza del certificado. No se puede convertir una clave clásica en una PQC equivalente; genera un par independiente.
4. Genera ML-KEM-768 o ML-DSA-65 (SPKI/PKCS#8), o una identidad híbrida age ML-KEM-768+X25519 para archivos. Guarda la clave pública y la privada protegida. Conserva el código de recuperación de 64 caracteres por separado. No existe servicio de recuperación.
5. Firma con ML-DSA-65 y verifica el archivo original, la firma separada y la clave pública. Una firma válida no acredita identidad. Cifra con el destinatario híbrido y descifra con la identidad protegida y el código. Verifica la clave del destinatario por un canal independiente. Límite inicial: 8 MiB del archivo original.
6. Limpia la sesión y cierra el navegador. Las descargas y códigos guardados permanecen; JavaScript no garantiza el borrado físico de memoria.

## English

**PRIVATE ALPHA. Do not use production keys, documents or sensitive information.** Not a FIPS validation, independent audit or qualified eIDAS signature.

1. Download only from the authorized private repository. Compare the SHA-256 of `toolkit.html` with the GitHub Actions run log. A hash shipped inside the same package does not independently authenticate its source.
2. Open `toolkit.html` in a modern browser. It is self-contained with no CDN or backend. Automated tests use HTTP loopback followed by offline mode; direct file opening and physical mobile devices remain to be tested.
3. Analyze public PEM keys or certificates and generate a migration plan. Never submit private keys to the analyzer. Structural identification does not establish certificate trust or overall security. Classical keys cannot be converted into equivalent PQC keys; generate independent pairs.
4. Generate ML-KEM-768 or ML-DSA-65 (SPKI/PKCS#8), or a separate hybrid age ML-KEM-768+X25519 file identity. Save the public key and encrypted private key. Store the 64-character recovery code separately. There is no recovery service.
5. Sign with protected ML-DSA-65 and verify the original file, detached signature and public key. Valid signatures do not establish identity. Encrypt to the hybrid recipient and decrypt with the protected identity and code. Authenticate recipients out of band. Initial limit: 8 MiB of original file data.
6. Clear the session and close the browser. Downloads and separately saved codes remain; JavaScript cannot guarantee physical memory erasure.

## Release gate

Evidence for commit f4664f5893bae8153167f4b07cfaf2c19c13d5dcb277aeeb053e7787bcd64d7a: workflows 47352519908, 47352519873, 47352520045, 47352519857, 47352519874 passed. Actual Chromium, Firefox and WebKit end-to-end operation verified offline; 50 NIST ACVP keyGen sample cases; native interoperability and age Go cross-tests. These are not a complete ACVP suite.

Remaining before public production recommendation: independent crypto review (including side channels and two Noble PQC versions in separate dependency graphs), physical mobile memory/availability tests (scrypt ~256 MiB), authenticated release provenance, review of hosting origin and response headers, more negative tests and documentation. No silent downgrade. No production secrets. No public deployment authorized by this private package. A hostile origin, extension, OS, clipboard or browser can compromise secrets even with CSP. Re-encrypting data does not protect previously captured ciphertext. Public key authenticity remains external to this application.
