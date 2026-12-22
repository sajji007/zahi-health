# Launch se pehle
Yeh qanooni raay nahin. Har cheez wakeel ya mutalliqa idare se confirm karein.

## Qanooni
- [ ] Doctor: PMDC number https://pmdc.pk par khud check karein (naam, number, kab tak valid).
- [ ] Punjab ke hospital, clinic, lab: licence https://os.phc.org.pk/verify.aspx par. Doosre soobon ka apna commission hai.
- [ ] Pharmacy: drug sale licence zila drug control office se. Online order ke qawaid DRAP/wakeel se likhit mein, phir Admin > Settings mein kholein.
- [ ] Telemedicine: online muaine ke mojooda qawaid PMDC aur soobai commission se.
- [ ] Data: 2026 ki talash ke mutabiq Personal Data Protection Bill abhi qanoon nahin bana, PECA 2016 lagu hai. Launch ke din dobara dekhein.
- [ ] Privacy notice, terms, aur record kitne saal rakhna hai: wakeel ki manzoori.
- [ ] Emergency numbers (1122, 115, 15) har shehr mein khud mila kar dekhein.

## Security
- [ ] Bahar ki team se penetration test. Hamare automated tests is ki jagah nahin lete.
- [ ] HTTPS, `PUBLIC_URL=https://...`; HTTPS ke baghair asli data na dalein.
- [ ] SMS OTP: abhi mobile number tasdeeq nahin hota, yani koi doosre ka number likh sakta hai.
- [ ] Admin ke liye doosra step (2FA). Abhi nahin hai.
- [ ] `DATA_KEY` server aur backup se alag, mehfooz jagah.
- [ ] Rozana backup, aur mahine mein aik baar restore kar ke dekhna.
- [ ] Error monitoring aur uptime alert (`/api/health`).

## Jo ban chuka hai
Passwords scrypt; 8 ghalat koshishon par 15 minute lock; sehat ka data, files, notes, lab ke test aur pate AES-256-GCM se encrypted; record sirf mareez aur us ke chunay hue doctor tak; har kholne ka andraj; audit log app se badla nahin ja sakta (database ka malik phir bhi mita sakta hai, is liye DB access mehdood rakhein); double booking database khud rokta hai; licence expire ho to doctor/idara khud gayab.

Encrypted **nahin**: naam, mobile number, tareekh-e-paidaish, appointment ka doctor aur waqt, reviews aur shikayat ka matn. In ke liye server ki disk encrypt karein.
