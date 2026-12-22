const g=i=>document.getElementById(i);g('demo').onclick=()=>ZahiApp.demo(false);g('reset').onclick=()=>ZahiApp.demo(true);
g('url').value=ZahiApp.server();if(location.search==='?down'){g('err').hidden=false;g('err').textContent='سرور نہیں ملا۔ پتہ اور انٹرنیٹ یا Wi-Fi دیکھیں۔'}
g('srv').onsubmit=e=>{e.preventDefault();if(!ZahiApp.connect(g('url').value.trim())){g('err').hidden=false;g('err').textContent='پتہ درست نہیں۔ https:// سے شروع ہونا چاہیے۔ http:// صرف اپنے گھر یا دفتر کے Wi-Fi پر چلے گا۔'}};
