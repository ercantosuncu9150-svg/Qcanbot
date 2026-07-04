const express = require('express');
const { TelegramClient } = require('telegram');
const { StringSession } = require('telegram/sessions');
const { Api } = require('telegram/tl');
const fs = require('fs');
const path = require('path');

const app = express();
app.use(express.json({ strict: false }));

const PORT = process.env.PORT || 3000;

// Telegram API bilgileri
const API_ID = 2040;
const API_HASH = 'b18441a1ff607e10a989891a5462e627';

const DATA_FILE = path.join(__dirname, 'data.json');

// ─── data.json yönetimi ──────────────────────────────────────────────────────
const DEFAULT_DATA = {
  accounts: {},
  settings: {
    keepAlive: true
  }
};

function loadData() {
  try {
    if (fs.existsSync(DATA_FILE)) {
      const raw = fs.readFileSync(DATA_FILE, 'utf8');
      const data = JSON.parse(raw);
      for (const key of Object.keys(DEFAULT_DATA)) {
        if (!(key in data)) {
          data[key] = DEFAULT_DATA[key];
        }
      }
      return data;
    }
  } catch (e) {
    console.log('Data dosyası okunamadı, yeni oluşturuluyor.');
  }
  return JSON.parse(JSON.stringify(DEFAULT_DATA));
}

function saveData(data) {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2), 'utf8');
  } catch (e) {
    console.error('Data kaydedilemedi:', e.message);
  }
}

// ─── Verileri yükle ──────────────────────────────────────────────────────────
let data = loadData();
let accounts = data.accounts || {};

// ─── Telegram Client'lar ─────────────────────────────────────────────────────
const clients = {};
const pendingAuth = {};
let keepAliveActive = true;

// ─── Log sistemi ──────────────────────────────────────────────────────────────
function addLog(phone, msg, type) {
  type = type || 'info';
  
  if (!accounts[phone]) {
    accounts[phone] = {
      session: '',
      connected: false,
      bots: {},
      botStates: {},
      logs: []
    };
  }
  
  if (!accounts[phone].logs) accounts[phone].logs = [];
  
  const logEntry = { msg: String(msg), type: type, time: new Date().toLocaleTimeString('tr-TR') };
  accounts[phone].logs.unshift(logEntry);
  if (accounts[phone].logs.length > 300) accounts[phone].logs.pop();
  
  saveData(data);
  console.log(`[${phone}] [${type.toUpperCase()}] ${msg}`);
}

function saveAccountData(phone) {
  data.accounts = accounts;
  saveData(data);
}

// ─── OTURUM YENİLEME VE KONTROL ────────────────────────────────────────────

async function checkAndReconnect(phone) {
  try {
    const acc = accounts[phone];
    if (!acc || !acc.session) return false;
    
    if (clients[phone]) {
      try {
        await clients[phone].invoke(new Api.ping({ pingId: Date.now() }));
        return true;
      } catch (e) {
        console.log(`[${phone}] Bağlantı koptu, yeniden bağlanılıyor...`);
        delete clients[phone];
      }
    }
    
    const client = new TelegramClient(
      new StringSession(acc.session),
      API_ID,
      API_HASH,
      {
        connectionRetries: 10,
        useWSS: true,
        retryDelay: 1000,
        maxRetries: 10
      }
    );
    
    await client.connect();
    
    if (await client.isUserAuthorized()) {
      clients[phone] = client;
      acc.connected = true;
      saveData(data);
      addLog(phone, '✅ Oturum yenilendi ve bağlantı kuruldu!', 'success');
      startAllBotsForAccount(phone);
      return true;
    } else {
      acc.connected = false;
      saveData(data);
      addLog(phone, '❌ Oturum geçersiz, yeniden giriş yapın!', 'error');
      return false;
    }
  } catch (e) {
    console.log(`[${phone}] Yeniden bağlanma hatası: ${e.message}`);
    return false;
  }
}

async function checkAllConnections() {
  console.log('[CHECK] Tüm hesaplar kontrol ediliyor...');
  for (const phone in accounts) {
    await checkAndReconnect(phone);
  }
}

// ─── KEEP-ALIVE ──────────────────────────────────────────────────────────────

async function keepAlive1() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/ping`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive2() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/health`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive3() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/status`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive4() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive5() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/accounts`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive6() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/accounts`, { timeout: 5000 });
    } catch (e) {}
  }
}

async function keepAlive7() {
  if (!keepAliveActive) return;
  for (const phone in accounts) {
    if (accounts[phone].session) {
      await checkAndReconnect(phone);
    }
  }
}

async function keepAlive8() {
  if (!keepAliveActive) return;
  const renderHost = process.env.RENDER_EXTERNAL_HOSTNAME || process.env.RENDER_INTERNAL_HOSTNAME;
  if (renderHost) {
    const renderUrl = `https://${renderHost}`;
    try {
      await fetch(`${renderUrl}/api/ping`, { timeout: 2000 });
    } catch (e) {}
  }
}

setInterval(keepAlive1, 5000);
setInterval(keepAlive2, 10000);
setInterval(keepAlive3, 15000);
setInterval(keepAlive4, 20000);
setInterval(keepAlive5, 25000);
setInterval(keepAlive6, 30000);
setInterval(keepAlive7, 35000);
setInterval(keepAlive8, 2000);
setInterval(checkAllConnections, 30000);

setTimeout(keepAlive1, 1000);
setTimeout(keepAlive2, 2000);
setTimeout(keepAlive3, 3000);
setTimeout(keepAlive4, 4000);
setTimeout(keepAlive5, 5000);
setTimeout(keepAlive6, 6000);
setTimeout(keepAlive7, 7000);
setTimeout(keepAlive8, 800);
setTimeout(checkAllConnections, 5000);

// ─── API Ping endpoint'leri ─────────────────────────────────────────────────
app.get('/api/ping', (req, res) => {
  res.json({ ok: true, time: new Date().toISOString() });
});

app.get('/api/health', (req, res) => {
  res.json({ ok: true, status: 'healthy', time: new Date().toISOString() });
});

app.get('/api/status', (req, res) => {
  const accountStatus = {};
  for (const phone in accounts) {
    accountStatus[phone] = {
      connected: accounts[phone].connected || false,
      botCount: Object.keys(accounts[phone].bots || {}).length,
      runningBots: Object.values(accounts[phone].bots || {}).filter(b => b.running).length
    };
  }
  res.json({ ok: true, accounts: accountStatus, time: new Date().toISOString() });
});

// ─── Hesap Yönetimi API'leri ──────────────────────────────────────────────

app.get('/api/accounts', (req, res) => {
  const accountList = {};
  for (const phone in accounts) {
    const acc = accounts[phone];
    accountList[phone] = {
      phone: phone,
      connected: acc.connected || false,
      botCount: Object.keys(acc.bots || {}).length,
      runningBots: Object.values(acc.bots || {}).filter(b => b.running).length,
      logs: (acc.logs || []).slice(0, 30)
    };
  }
  res.json({ ok: true, accounts: accountList });
});

app.post('/api/account/add', async (req, res) => {
  const { phone } = req.body;
  
  if (!phone) {
    return res.json({ ok: false, error: 'Telefon numarası gerekli' });
  }
  
  const cleanPhone = phone.trim();
  
  try {
    if (clients[cleanPhone]) {
      try { await clients[cleanPhone].disconnect(); } catch(e) {}
      delete clients[cleanPhone];
    }
    
    const existingSession = accounts[cleanPhone]?.session || '';
    const client = new TelegramClient(
      new StringSession(existingSession),
      API_ID,
      API_HASH,
      {
        connectionRetries: 10,
        useWSS: true,
        retryDelay: 1000,
        maxRetries: 10
      }
    );
    
    await client.connect();
    
    const result = await client.sendCode({
      apiId: API_ID,
      apiHash: API_HASH
    }, cleanPhone);
    
    pendingAuth[cleanPhone] = {
      client: client,
      phoneCodeHash: result.phoneCodeHash,
      step: 'code_sent'
    };
    
    if (!accounts[cleanPhone]) {
      accounts[cleanPhone] = {
        session: '',
        connected: false,
        bots: {},
        botStates: {},
        logs: []
      };
      saveData(data);
    }
    
    addLog(cleanPhone, `📱 Doğrulama kodu gönderildi`, 'success');
    res.json({ ok: true, message: 'Kod gönderildi' });
    
  } catch(e) {
    res.json({ ok: false, error: e.message });
  }
});

app.post('/api/account/verify', async (req, res) => {
  const { phone, code } = req.body;
  
  if (!phone || !code) {
    return res.json({ ok: false, error: 'Telefon ve kod gerekli' });
  }
  
  const cleanPhone = phone.trim();
  const pending = pendingAuth[cleanPhone];
  
  if (!pending) {
    return res.json({ ok: false, error: 'Önce kod gönderin' });
  }
  
  try {
    const client = pending.client;
    
    await client.invoke(new Api.auth.SignIn({
      phoneNumber: cleanPhone,
      phoneCodeHash: pending.phoneCodeHash,
      phoneCode: code.trim()
    }));
    
    const session = client.session.save();
    
    if (!accounts[cleanPhone]) {
      accounts[cleanPhone] = {
        session: session,
        connected: true,
        bots: {},
        botStates: {},
        logs: []
      };
    } else {
      accounts[cleanPhone].session = session;
      accounts[cleanPhone].connected = true;
    }
    
    clients[cleanPhone] = client;
    delete pendingAuth[cleanPhone];
    saveData(data);
    
    addLog(cleanPhone, '✅ Giriş başarılı! Oturum kaydedildi.', 'success');
    startAllBotsForAccount(cleanPhone);
    
    res.json({ ok: true });
    
  } catch(e) {
    if (e.message && e.message.includes('SESSION_PASSWORD_NEEDED')) {
      pendingAuth[cleanPhone].step = 'need_2fa';
      res.json({ ok: true, need2fa: true });
    } else {
      res.json({ ok: false, error: e.message });
    }
  }
});

app.post('/api/account/verify-2fa', async (req, res) => {
  const { phone, password } = req.body;
  
  if (!phone || !password) {
    return res.json({ ok: false, error: 'Telefon ve şifre gerekli' });
  }
  
  const cleanPhone = phone.trim();
  const pending = pendingAuth[cleanPhone];
  
  if (!pending) {
    return res.json({ ok: false, error: 'Önce kod gönderin' });
  }
  
  try {
    const { computeCheck } = require('telegram/Password');
    const client = pending.client;
    const passwordSrp = await client.invoke(new Api.account.GetPassword());
    const checkPassword = await computeCheck(passwordSrp, password);
    
    await client.invoke(new Api.auth.CheckPassword({ password: checkPassword }));
    
    const session = client.session.save();
    
    if (!accounts[cleanPhone]) {
      accounts[cleanPhone] = {
        session: session,
        connected: true,
        bots: {},
        botStates: {},
        logs: []
      };
    } else {
      accounts[cleanPhone].session = session;
      accounts[cleanPhone].connected = true;
    }
    
    clients[cleanPhone] = client;
    delete pendingAuth[cleanPhone];
    saveData(data);
    
    addLog(cleanPhone, '✅ 2FA doğrulandı! Oturum kaydedildi.', 'success');
    startAllBotsForAccount(cleanPhone);
    
    res.json({ ok: true });
    
  } catch(e) {
    res.json({ ok: false, error: e.message });
  }
});

app.post('/api/account/remove', async (req, res) => {
  const { phone } = req.body;
  
  if (!phone) {
    return res.json({ ok: false, error: 'Telefon gerekli' });
  }
  
  const cleanPhone = phone.trim();
  
  if (clients[cleanPhone]) {
    try { await clients[cleanPhone].disconnect(); } catch(e) {}
    delete clients[cleanPhone];
  }
  
  if (pendingAuth[cleanPhone]) {
    delete pendingAuth[cleanPhone];
  }
  
  delete accounts[cleanPhone];
  saveData(data);
  
  console.log(`[ACCOUNT] ${cleanPhone} silindi`);
  res.json({ ok: true });
});

// ─── Bot Yönetimi API'leri ─────────────────────────────────────────────────

// Bot ekle - DÜZELTİLDİ
app.post('/api/bot/add', (req, res) => {
  const { phone, name, chatId, messages, delay, typingDelay, prefix, usePrefix } = req.body;
  
  console.log('[BOT ADD] Gelen veri:', req.body);
  
  if (!phone) {
    console.log('[BOT ADD] Hata: Telefon eksik');
    return res.json({ ok: false, error: 'Telefon gerekli' });
  }
  
  if (!accounts[phone]) {
    console.log('[BOT ADD] Hata: Hesap bulunamadı:', phone);
    return res.json({ ok: false, error: 'Hesap bulunamadı' });
  }
  
  if (!name) {
    console.log('[BOT ADD] Hata: Bot adı eksik');
    return res.json({ ok: false, error: 'Bot adı gerekli' });
  }
  
  if (accounts[phone].bots[name]) {
    console.log('[BOT ADD] Hata: Bot zaten var:', name);
    return res.json({ ok: false, error: 'Bu isimde bot zaten var' });
  }
  
  if (!chatId) {
    console.log('[BOT ADD] Hata: Chat ID eksik');
    return res.json({ ok: false, error: 'Chat ID gerekli' });
  }
  
  if (!messages || messages.length === 0) {
    console.log('[BOT ADD] Hata: Mesajlar boş');
    return res.json({ ok: false, error: 'En az 1 mesaj girin' });
  }
  
  // Botu ekle
  accounts[phone].bots[name] = {
    name: name,
    chatId: chatId,
    messages: messages.filter(m => m.trim()),
    delay: delay || 1000,
    typingDelay: typingDelay || 2000,
    prefix: prefix || '',
    usePrefix: usePrefix || false,
    running: false,
    stats: { sent: 0, errors: 0, loops: 0 }
  };
  
  saveData(data);
  addLog(phone, `🤖 Userbot eklendi: ${name} -> ${chatId}`, 'success');
  
  console.log('[BOT ADD] Başarılı! Bot eklendi:', name);
  console.log('[BOT ADD] Mevcut botlar:', Object.keys(accounts[phone].bots));
  
  res.json({ ok: true, bot: accounts[phone].bots[name] });
});

// Bot sil
app.post('/api/bot/remove', (req, res) => {
  const { phone, name } = req.body;
  
  if (!phone || !accounts[phone]) return res.json({ ok: false, error: 'Hesap bulunamadı' });
  if (!accounts[phone].bots[name]) return res.json({ ok: false, error: 'Bot bulunamadı' });
  
  delete accounts[phone].bots[name];
  if (accounts[phone].botStates) {
    delete accounts[phone].botStates[name];
  }
  saveData(data);
  addLog(phone, `🗑️ Userbot silindi: ${name}`, 'warn');
  res.json({ ok: true });
});

// Bot başlat
app.post('/api/bot/start', async (req, res) => {
  const { phone, name } = req.body;
  
  if (!phone || !accounts[phone]) return res.json({ ok: false, error: 'Hesap bulunamadı' });
  if (!accounts[phone].connected) return res.json({ ok: false, error: 'Hesaba giriş yapılmamış' });
  if (!clients[phone]) return res.json({ ok: false, error: 'Telegram bağlantısı yok' });
  if (!accounts[phone].bots[name]) return res.json({ ok: false, error: 'Bot bulunamadı' });
  
  const bot = accounts[phone].bots[name];
  if (bot.running) return res.json({ ok: false, error: 'Bot zaten çalışıyor' });
  
  if (!accounts[phone].botStates) accounts[phone].botStates = {};
  accounts[phone].botStates[name] = { running: true };
  bot.running = true;
  saveData(data);
  
  addLog(phone, `🚀 Userbot başlatıldı: ${name} -> ${bot.chatId}`, 'success');
  startBotSpam(phone, name);
  res.json({ ok: true });
});

// Bot durdur
app.post('/api/bot/stop', (req, res) => {
  const { phone, name } = req.body;
  
  if (!phone || !accounts[phone]) return res.json({ ok: false, error: 'Hesap bulunamadı' });
  if (!accounts[phone].bots[name]) return res.json({ ok: false, error: 'Bot bulunamadı' });
  
  if (accounts[phone].botStates && accounts[phone].botStates[name]?.running) {
    accounts[phone].botStates[name].running = false;
    accounts[phone].bots[name].running = false;
    saveData(data);
    addLog(phone, `⏹️ Userbot durduruldu: ${name}`, 'warn');
  }
  res.json({ ok: true });
});

// Bot güncelle
app.post('/api/bot/update', (req, res) => {
  const { phone, name, chatId, messages, delay, typingDelay, prefix, usePrefix } = req.body;
  
  if (!phone || !accounts[phone]) return res.json({ ok: false, error: 'Hesap bulunamadı' });
  if (!accounts[phone].bots[name]) return res.json({ ok: false, error: 'Bot bulunamadı' });
  
  const bot = accounts[phone].bots[name];
  if (chatId !== undefined) bot.chatId = chatId;
  if (messages !== undefined) bot.messages = messages;
  if (delay !== undefined) bot.delay = delay;
  if (typingDelay !== undefined) bot.typingDelay = typingDelay;
  if (prefix !== undefined) bot.prefix = prefix;
  if (usePrefix !== undefined) bot.usePrefix = usePrefix;
  
  saveData(data);
  addLog(phone, `✏️ Userbot güncellendi: ${name}`, 'info');
  res.json({ ok: true });
});

// Hesap botlarını getir - DÜZELTİLDİ
app.get('/api/bots/:phone', (req, res) => {
  const phone = req.params.phone;
  
  console.log('[BOTS GET] İstenen hesap:', phone);
  console.log('[BOTS GET] Mevcut hesaplar:', Object.keys(accounts));
  
  if (!accounts[phone]) {
    console.log('[BOTS GET] Hesap bulunamadı');
    return res.json({ ok: false, error: 'Hesap bulunamadı' });
  }
  
  const botList = {};
  for (const name in accounts[phone].bots) {
    const bot = accounts[phone].bots[name];
    botList[name] = {
      name: name,
      chatId: bot.chatId,
      messagesCount: bot.messages.length,
      running: bot.running || false,
      delay: bot.delay,
      typingDelay: bot.typingDelay,
      prefix: bot.prefix,
      usePrefix: bot.usePrefix,
      stats: bot.stats
    };
  }
  
  console.log('[BOTS GET] Bulunan botlar:', Object.keys(botList));
  
  res.json({
    phone: phone,
    connected: accounts[phone].connected || false,
    bots: botList,
    logs: (accounts[phone].logs || []).slice(0, 60)
  });
});

// ─── Spam döngüsü ──────────────────────────────────────────────────────────

async function startBotSpam(phone, botName) {
  const bot = accounts[phone]?.bots[botName];
  const state = accounts[phone]?.botStates?.[botName];
  
  if (!bot || !state || !state.running) return;
  
  const sleep = (ms) => new Promise(r => setTimeout(r, ms));
  
  while (state.running) {
    const currentBot = accounts[phone]?.bots[botName];
    if (!currentBot || !currentBot.messages.length || !currentBot.chatId) {
      await sleep(3000);
      continue;
    }
    
    if (!clients[phone] || !accounts[phone]?.connected) {
      addLog(phone, `❌ [${botName}] Bağlantı yok, yeniden bağlanılıyor...`, 'error');
      await checkAndReconnect(phone);
      if (!clients[phone] || !accounts[phone]?.connected) {
        await sleep(10000);
        continue;
      }
    }
    
    const client = clients[phone];
    currentBot.stats.loops++;
    
    for (let i = 0; i < currentBot.messages.length; i++) {
      if (!state.running) break;
      
      let msg = currentBot.messages[i];
      if (currentBot.usePrefix && currentBot.prefix) {
        msg = currentBot.prefix + ' ' + msg;
      }
      
      try {
        try {
          await client.invoke(new Api.messages.SetTyping({
            peer: currentBot.chatId,
            action: new Api.SendMessageTypingAction()
          }));
        } catch(te) {}
        
        if (currentBot.typingDelay > 0) await sleep(currentBot.typingDelay);
        if (!state.running) break;
        
        await client.sendMessage(currentBot.chatId, { message: msg });
        currentBot.stats.sent++;
        addLog(phone, `✓ [${botName}] ${msg.substring(0,35)}`, 'success');
        saveData(data);
        
      } catch(e) {
        currentBot.stats.errors++;
        addLog(phone, `✗ [${botName}] ${e.message.substring(0,50)}`, 'error');
        
        if (e.message && e.message.includes('FLOOD_WAIT')) {
          const wait = parseInt(e.message.match(/\d+/) || [10])[0] * 1000;
          addLog(phone, `⏳ FloodWait ${wait/1000}sn bekleniyor...`, 'warn');
          await sleep(wait);
        } else if (e.message && (e.message.includes('disconnect') || e.message.includes('timeout'))) {
          await checkAndReconnect(phone);
          await sleep(5000);
        }
      }
      
      if (currentBot.delay > 0 && state.running) await sleep(currentBot.delay);
    }
  }
}

async function startAllBotsForAccount(phone) {
  if (!accounts[phone] || !accounts[phone].bots) return;
  
  for (const name in accounts[phone].bots) {
    if (accounts[phone].bots[name].running) {
      if (!accounts[phone].botStates) accounts[phone].botStates = {};
      accounts[phone].botStates[name] = { running: true };
      startBotSpam(phone, name);
      addLog(phone, `🤖 Otomatik başlatıldı: ${name}`, 'success');
    }
  }
}

// ─── Otomatik giriş ──────────────────────────────────────────────────────────

async function autoLoginAll() {
  console.log('[AUTO-LOGIN] Tüm hesaplar kontrol ediliyor...');
  console.log('[AUTO-LOGIN] Kayıtlı hesap sayısı:', Object.keys(accounts).length);
  
  for (const phone in accounts) {
    const acc = accounts[phone];
    console.log(`[AUTO-LOGIN] ${phone} kontrol ediliyor...`);
    
    if (!acc.session) {
      console.log(`[AUTO-LOGIN] ${phone} oturumu yok`);
      continue;
    }
    
    try {
      const client = new TelegramClient(
        new StringSession(acc.session),
        API_ID,
        API_HASH,
        {
          connectionRetries: 10,
          useWSS: true,
          retryDelay: 1000,
          maxRetries: 10
        }
      );
      
      await client.connect();
      
      if (await client.isUserAuthorized()) {
        clients[phone] = client;
        acc.connected = true;
        saveData(data);
        addLog(phone, '✅ Oturum otomatik yüklendi!', 'success');
        startAllBotsForAccount(phone);
        console.log(`[AUTO-LOGIN] ${phone} başarıyla bağlandı`);
      } else {
        acc.connected = false;
        console.log(`[AUTO-LOGIN] ${phone} yetkilendirilmedi`);
      }
    } catch(e) {
      acc.connected = false;
      addLog(phone, `❌ Oturum yüklenemedi: ${e.message}`, 'error');
      console.log(`[AUTO-LOGIN] ${phone} hata: ${e.message}`);
    }
  }
  
  saveData(data);
  console.log('[AUTO-LOGIN] İşlem tamamlandı');
}

// ─── HTML arayüzü ──────────────────────────────────────────────────────────

const HTML = `<!DOCTYPE html>
<html lang="tr">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Wazer Multi-Userbot Manager</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body { font-family: system-ui, sans-serif; background: #0a0a0f; color: #e2e8f0; }
    .header { text-align: center; padding: 40px 20px; background: linear-gradient(135deg, #0a0a0f, #1a1a2e); border-bottom: 1px solid #1e1e30; }
    .badge { display: inline-block; background: linear-gradient(135deg, #7c3aed20, #a855f710); border: 1px solid #7c3aed40; border-radius: 100px; padding: 6px 16px; font-size: 11px; margin-bottom: 16px; color: #a855f7; }
    h1 { font-size: 48px; background: linear-gradient(135deg, #fff, #a855f7, #fbbf24); -webkit-background-clip: text; -webkit-text-fill-color: transparent; }
    .sub { color: #64748b; font-size: 13px; }
    .container { max-width: 1400px; margin: 0 auto; padding: 30px 20px; }
    .card { background: #0d0d14; border: 1px solid #1e1e30; border-radius: 20px; padding: 20px; margin-bottom: 20px; }
    .card-header { font-size: 12px; font-weight: 700; color: #64748b; margin-bottom: 16px; border-bottom: 1px solid #1e1e30; padding-bottom: 12px; display: flex; align-items: center; gap: 8px; }
    .form-group { margin-bottom: 12px; }
    label { font-size: 11px; font-weight: 600; color: #94a3b8; display: block; margin-bottom: 4px; }
    input, textarea, select { width: 100%; background: #12121e; border: 1px solid #1e1e30; border-radius: 10px; padding: 10px 12px; color: #e2e8f0; font-size: 13px; outline: none; }
    input:focus, textarea:focus, select:focus { border-color: #7c3aed; }
    textarea { resize: vertical; min-height: 80px; font-family: monospace; }
    button { border: none; border-radius: 10px; padding: 10px 16px; font-weight: 600; cursor: pointer; font-size: 12px; transition: all 0.2s; }
    .btn-primary { background: linear-gradient(135deg, #7c3aed, #a855f7); color: white; }
    .btn-success { background: linear-gradient(135deg, #10b981, #059669); color: white; }
    .btn-danger { background: linear-gradient(135deg, #ef4444, #dc2626); color: white; }
    .btn-warning { background: linear-gradient(135deg, #f59e0b, #d97706); color: white; }
    .btn-secondary { background: #1e1e30; color: #94a3b8; }
    .btn-sm { padding: 6px 12px; font-size: 11px; }
    .flex { display: flex; gap: 8px; flex-wrap: wrap; }
    .account-item { background: #12121e; border-radius: 12px; padding: 12px; margin-bottom: 10px; border: 1px solid #1e1e30; }
    .account-phone { font-weight: 700; color: #a855f7; }
    .status-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 11px; font-weight: 600; }
    .status-badge.connected { background: #10b98120; color: #10b981; border: 1px solid #10b98130; }
    .status-badge.disconnected { background: #ef444420; color: #ef4444; border: 1px solid #ef444430; }
    .bot-item { background: #1a1a2e; border-radius: 8px; padding: 10px; margin-bottom: 8px; border: 1px solid #2a2a40; }
    .bot-name { font-weight: 600; color: #a855f7; }
    .logs { background: #0d0d14; border: 1px solid #1e1e30; border-radius: 20px; padding: 20px; margin-top: 20px; max-height: 300px; overflow-y: auto; font-family: monospace; font-size: 11px; }
    .log-entry { display: flex; gap: 10px; padding: 4px 8px; border-radius: 6px; }
    .log-time { color: #64748b; }
    .log-success { color: #10b981; }
    .log-error { color: #ef4444; }
    .log-warn { color: #f59e0b; }
    .log-info { color: #94a3b8; }
    .switch { position: relative; display: inline-block; width: 40px; height: 20px; }
    .switch input { opacity: 0; width: 0; height: 0; }
    .slider { position: absolute; cursor: pointer; top: 0; left: 0; right: 0; bottom: 0; background-color: #1e1e30; border-radius: 20px; }
    .slider:before { position: absolute; content: ""; height: 16px; width: 16px; left: 2px; bottom: 2px; background-color: white; border-radius: 50%; }
    input:checked + .slider { background-color: #a855f7; }
    input:checked + .slider:before { transform: translateX(20px); }
    .keep-alive-badge { display: inline-block; padding: 4px 12px; border-radius: 20px; font-size: 10px; background: #10b98120; color: #10b981; border: 1px solid #10b98130; margin: 2px; }
    .tab { display: none; }
    .tab.active { display: block; }
    .tab-buttons { display: flex; gap: 8px; margin-bottom: 16px; flex-wrap: wrap; }
    .tab-buttons button { flex: 1; min-width: 100px; }
    .hidden { display: none; }
    .uptime-badge { background: #7c3aed20; color: #a855f7; border: 1px solid #7c3aed40; padding: 4px 12px; border-radius: 20px; font-size: 11px; }
  </style>
</head>
<body>
  <div class="header">
    <div class="badge">👥 MULTI-USERBOT v5.1</div>
    <h1>Wazer Multi-Userbot Manager</h1>
    <p class="sub">Çoklu Hesap · Kalıcı Oturum · 8x Keep-Alive · Otomatik Yeniden Bağlanma</p>
    <div style="margin-top:10px">
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #1 (5sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #2 (10sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #3 (15sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #4 (20sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #5 (25sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #6 (30sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #7 (35sn)</span>
      <span class="keep-alive-badge">🔄 KEEP-ALIVE #8 (2sn)</span>
    </div>
  </div>

  <div class="container">
    <div class="tab-buttons">
      <button class="btn-primary" onclick="showTab('accounts')">👤 Hesaplar</button>
      <button class="btn-secondary" onclick="showTab('bots')">🤖 Botlar</button>
      <button class="btn-secondary" onclick="showTab('addbot')">➕ Bot Ekle</button>
    </div>

    <!-- Accounts Tab -->
    <div id="tab-accounts" class="tab active">
      <div class="card">
        <div class="card-header">📱 Hesap Ekle / Giriş Yap</div>
        <div class="flex">
          <div class="form-group" style="flex:3">
            <label>Telefon Numarası</label>
            <input type="tel" id="loginPhone" placeholder="+905551234567">
          </div>
          <div class="form-group" style="flex:1">
            <label>&nbsp;</label>
            <button class="btn-primary" style="width:100%" onclick="sendCode()">📱 Kod Gönder</button>
          </div>
        </div>
        <div id="codeSection" class="hidden">
          <div class="flex">
            <div class="form-group" style="flex:2">
              <label>Doğrulama Kodu</label>
              <input type="text" id="verifyCode" placeholder="12345" maxlength="6">
            </div>
            <div class="form-group" style="flex:1">
              <label>&nbsp;</label>
              <button class="btn-success" style="width:100%" onclick="verifyCode()">✅ Doğrula</button>
            </div>
          </div>
        </div>
        <div id="twofaSection" class="hidden">
          <div class="flex">
            <div class="form-group" style="flex:2">
              <label>2FA Şifresi</label>
              <input type="password" id="twofaPassword" placeholder="Şifrenizi girin">
            </div>
            <div class="form-group" style="flex:1">
              <label>&nbsp;</label>
              <button class="btn-success" style="width:100%" onclick="verify2FA()">✅ Doğrula</button>
            </div>
          </div>
        </div>
      </div>

      <div class="card">
        <div class="card-header">👥 Kayıtlı Hesaplar</div>
        <div id="accountsList">Hesap bulunmuyor...</div>
      </div>
    </div>

    <!-- Bots Tab -->
    <div id="tab-bots" class="tab">
      <div class="card">
        <div class="card-header">🤖 Tüm Botlar</div>
        <div id="allBotsList">Bot bulunmuyor...</div>
      </div>
    </div>

    <!-- Add Bot Tab -->
    <div id="tab-addbot" class="tab">
      <div class="card">
        <div class="card-header">➕ Yeni Userbot Ekle</div>
        <div class="form-group">
          <label>Hesap Seç</label>
          <select id="botPhone"><option value="">Önce hesap ekleyin</option></select>
        </div>
        <div class="form-group"><label>🤖 Userbot Adı</label><input type="text" id="newBotName" placeholder="ornek_bot"></div>
        <div class="form-group"><label>🎯 Hedef Chat ID / @username</label><input type="text" id="newBotChatId" placeholder="-1001234567890 veya @username"></div>
        <div class="form-group"><label>📝 Mesajlar (Her satır bir mesaj)</label><textarea id="newBotMessages" placeholder="Mesaj 1&#10;Mesaj 2&#10;Mesaj 3"></textarea></div>
        <div class="flex">
          <div class="form-group" style="flex:1"><label>⏱️ Mesaj Aralığı (ms)</label><input type="number" id="newBotDelay" value="1000"></div>
          <div class="form-group" style="flex:1"><label>✏️ Typing Süresi (ms)</label><input type="number" id="newBotTypingDelay" value="2000"></div>
        </div>
        <div class="flex">
          <div class="form-group" style="flex:2"><label>🏷️ Prefix (Etiket)</label><input type="text" id="newBotPrefix" placeholder="@tag veya [MSG]"></div>
          <div class="form-group" style="flex:1"><label class="flex" style="align-items:center;gap:8px"><span>🔘 Aktif</span><label class="switch"><input type="checkbox" id="newBotUsePrefix"><span class="slider"></span></label></label></div>
        </div>
        <button class="btn-primary" style="width:100%" onclick="addBot()">➕ Userbot Ekle</button>
      </div>
    </div>

    <!-- Logs -->
    <div class="card">
      <div class="card-header">📋 Canlı Loglar</div>
      <div class="logs" id="logs"></div>
    </div>
  </div>

  <script>
    let currentPhone = null;
    let accounts = {};

    function showTab(name) {
      document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
      document.getElementById('tab-' + name).classList.add('active');
    }

    async function api(endpoint, method = 'GET', data = null) {
      try {
        const options = { method, headers: { 'Content-Type': 'application/json' } };
        if (data) options.body = JSON.stringify(data);
        const res = await fetch(endpoint, options);
        return await res.json();
      } catch(e) { return { ok: false, error: e.message }; }
    }

    async function sendCode() {
      const phone = document.getElementById('loginPhone').value.trim();
      if (!phone) return alert('Telefon numarası girin!');
      currentPhone = phone;
      
      const btn = event.target;
      btn.textContent = 'Gönderiliyor...';
      btn.disabled = true;
      
      const res = await api('/api/account/add', 'POST', { phone });
      btn.textContent = '📱 Kod Gönder';
      btn.disabled = false;
      
      if (res.ok) {
        document.getElementById('codeSection').classList.remove('hidden');
        document.getElementById('twofaSection').classList.add('hidden');
        document.getElementById('verifyCode').focus();
        alert('Kod gönderildi!');
      } else {
        alert('Hata: ' + res.error);
      }
    }

    async function verifyCode() {
      const code = document.getElementById('verifyCode').value.trim();
      if (!code) return alert('Kodu girin!');
      
      const btn = event.target;
      btn.textContent = 'Doğrulanıyor...';
      btn.disabled = true;
      
      const res = await api('/api/account/verify', 'POST', { phone: currentPhone, code });
      btn.textContent = '✅ Doğrula';
      btn.disabled = false;
      
      if (res.ok) {
        if (res.need2fa) {
          document.getElementById('twofaSection').classList.remove('hidden');
          document.getElementById('twofaPassword').focus();
          alert('2FA şifresi gerekli!');
        } else {
          document.getElementById('codeSection').classList.add('hidden');
          document.getElementById('twofaSection').classList.add('hidden');
          alert('Giriş başarılı!');
          loadAll();
        }
      } else {
        alert('Hata: ' + res.error);
      }
    }

    async function verify2FA() {
      const password = document.getElementById('twofaPassword').value;
      if (!password) return alert('2FA şifresini girin!');
      
      const btn = event.target;
      btn.textContent = 'Doğrulanıyor...';
      btn.disabled = true;
      
      const res = await api('/api/account/verify-2fa', 'POST', { phone: currentPhone, password });
      btn.textContent = '✅ Doğrula';
      btn.disabled = false;
      
      if (res.ok) {
        document.getElementById('codeSection').classList.add('hidden');
        document.getElementById('twofaSection').classList.add('hidden');
        alert('Giriş başarılı!');
        loadAll();
      } else {
        alert('Hata: ' + res.error);
      }
    }

    async function removeAccount(phone) {
      if (!confirm('Bu hesabı silmek istediğinize emin misiniz?')) return;
      const res = await api('/api/account/remove', 'POST', { phone });
      if (res.ok) loadAll();
    }

    async function addBot() {
      const phone = document.getElementById('botPhone').value;
      if (!phone) return alert('Hesap seçin!');
      
      const name = document.getElementById('newBotName').value.trim();
      const chatId = document.getElementById('newBotChatId').value.trim();
      const messagesRaw = document.getElementById('newBotMessages').value;
      const messages = messagesRaw.split('\\n').filter(m => m.trim());
      const delay = parseInt(document.getElementById('newBotDelay').value) || 1000;
      const typingDelay = parseInt(document.getElementById('newBotTypingDelay').value) || 2000;
      const prefix = document.getElementById('newBotPrefix').value.trim();
      const usePrefix = document.getElementById('newBotUsePrefix').checked;

      if (!name) return alert('Userbot adı gerekli!');
      if (!chatId) return alert('Chat ID girin!');
      if (!messages.length) return alert('En az 1 mesaj girin!');

      const res = await api('/api/bot/add', 'POST', { 
        phone, name, chatId, messages, delay, typingDelay, prefix, usePrefix 
      });
      
      if (res.ok) {
        alert('Userbot eklendi!');
        document.getElementById('newBotName').value = '';
        document.getElementById('newBotChatId').value = '';
        document.getElementById('newBotMessages').value = '';
        document.getElementById('newBotPrefix').value = '';
        document.getElementById('newBotUsePrefix').checked = false;
        loadAll();
      } else {
        alert('Hata: ' + res.error);
      }
    }

    async function startBot(phone, name) {
      const res = await api('/api/bot/start', 'POST', { phone, name });
      if (res.ok) loadAll();
      else alert('Hata: ' + res.error);
    }

    async function stopBot(phone, name) {
      const res = await api('/api/bot/stop', 'POST', { phone, name });
      if (res.ok) loadAll();
      else alert('Hata: ' + res.error);
    }

    async function removeBot(phone, name) {
      if (!confirm('Botu silmek istediğinize emin misiniz?')) return;
      const res = await api('/api/bot/remove', 'POST', { phone, name });
      if (res.ok) loadAll();
      else alert('Hata: ' + res.error);
    }

    async function loadAccounts() {
      const res = await api('/api/accounts');
      if (!res.ok || !res.accounts) return;
      
      accounts = res.accounts || {};
      
      // Update phone select
      const select = document.getElementById('botPhone');
      select.innerHTML = '';
      const phoneKeys = Object.keys(accounts);
      
      if (phoneKeys.length === 0) {
        select.innerHTML = '<option value="">Önce hesap ekleyin</option>';
      } else {
        for (const phone of phoneKeys) {
          const opt = document.createElement('option');
          opt.value = phone;
          opt.textContent = phone + (accounts[phone].connected ? ' ✅' : ' ❌');
          select.appendChild(opt);
        }
      }
      
      // Render accounts
      const container = document.getElementById('accountsList');
      if (phoneKeys.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:#64748b">📱 Hesap bulunmuyor</div>';
        return;
      }
      
      let html = '';
      for (const phone of phoneKeys) {
        const acc = accounts[phone];
        const isConnected = acc.connected;
        html += \`
          <div class="account-item">
            <div class="flex" style="justify-content:space-between;align-items:center;margin-bottom:10px">
              <div>
                <span class="account-phone">\${phone}</span>
                <span class="status-badge \${isConnected ? 'connected' : 'disconnected'}">\${isConnected ? '✅ Bağlı' : '❌ Bağlı Değil'}</span>
                <span style="font-size:11px;color:#94a3b8;margin-left:8px">🤖 \${acc.botCount || 0} bot</span>
              </div>
              <button class="btn-danger btn-sm" onclick="removeAccount('\${phone}')">🗑️ Sil</button>
            </div>
            <div style="font-size:11px;color:#94a3b8">
              ▶️ Aktif Bot: \${acc.runningBots || 0}
            </div>
            <div style="margin-top:8px;font-size:10px;color:#64748b;max-height:80px;overflow-y:auto">
              \${(acc.logs || []).slice(0,5).map(l => '<div>['+l.time+'] '+l.msg+'</div>').join('')}
            </div>
          </div>
        \`;
      }
      container.innerHTML = html;
    }

    async function loadAllBots() {
      const container = document.getElementById('allBotsList');
      let html = '';
      let hasBots = false;
      
      const phoneKeys = Object.keys(accounts);
      
      if (phoneKeys.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:40px;color:#64748b">🤖 Önce hesap ekleyin</div>';
        return;
      }
      
      for (const phone of phoneKeys) {
        // Her hesap için botları ayrı ayrı çek
        const res = await api('/api/bots/' + encodeURIComponent(phone));
        if (!res.ok || !res.bots) continue;
        
        const botKeys = Object.keys(res.bots);
        if (botKeys.length === 0) continue;
        
        hasBots = true;
        html += \`<div class="account-item"><div style="font-weight:700;color:#a855f7;margin-bottom:8px">📱 \${phone} (\${botKeys.length} bot)</div>\`;
        
        for (const name of botKeys) {
          const bot = res.bots[name];
          const isRunning = bot.running;
          html += \`
            <div class="bot-item">
              <div class="flex" style="justify-content:space-between;align-items:center">
                <div><span class="bot-name">\${name}</span> → \${bot.chatId}</div>
                <div class="flex">
                  <button class="btn-sm \${isRunning ? 'btn-warning' : 'btn-success'}" onclick="\${isRunning ? 'stopBot' : 'startBot'}('\${phone}','\${name}')">\${isRunning ? '⏹ Durdur' : '▶ Başlat'}</button>
                  <button class="btn-danger btn-sm" onclick="removeBot('\${phone}','\${name}')">🗑️</button>
                </div>
              </div>
              <div style="font-size:10px;color:#94a3b8;margin-top:4px">
                Mesaj: \${bot.messagesCount} | Prefix: \${bot.usePrefix ? bot.prefix : 'Kapalı'} | Gönderi: \${(bot.stats?.sent || 0).toLocaleString()} | Hata: \${bot.stats?.errors || 0}
              </div>
            </div>
          \`;
        }
        html += \`</div>\`;
      }
      
      container.innerHTML = hasBots ? html : '<div style="text-align:center;padding:40px;color:#64748b">🤖 Bot bulunmuyor</div>';
    }

    async function loadLogs() {
      let allLogs = [];
      for (const phone in accounts) {
        const acc = accounts[phone];
        if (acc.logs) {
          const logsWithPhone = acc.logs.map(l => ({ ...l, phone }));
          allLogs = allLogs.concat(logsWithPhone);
        }
      }
      allLogs.sort((a, b) => a.time.localeCompare(b.time));
      allLogs = allLogs.slice(0, 60);
      
      const container = document.getElementById('logs');
      if (allLogs.length === 0) {
        container.innerHTML = '<div style="text-align:center;padding:20px;color:#64748b">Log bekleniyor...</div>';
        return;
      }
      
      let html = '';
      for (const log of allLogs) {
        let colorClass = 'log-info';
        if (log.type === 'success') colorClass = 'log-success';
        else if (log.type === 'error') colorClass = 'log-error';
        else if (log.type === 'warn') colorClass = 'log-warn';
        html += \`<div class="log-entry"><span class="log-time">[\${log.time}]</span><span style="color:#a855f7">\${log.phone}</span> <span class="\${colorClass}">\${log.msg}</span></div>\`;
      }
      container.innerHTML = html;
    }

    async function loadAll() {
      await loadAccounts();
      await loadAllBots();
      await loadLogs();
    }

    // ─── Init ─────────────────────────────────────────────────────────────

    loadAll();
    setInterval(loadAll, 3000);
  </script>
</body>
</html>`;

app.get('/', (req, res) => {
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.send(HTML);
});

// ─── Başlangıç ──────────────────────────────────────────────────────────────

autoLoginAll();

app.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════════════════════════════════╗
║     👥 WAZER MULTI-USERBOT MANAGER v5.1                         ║
║     Çoklu Hesap · Kalıcı Oturum · 8x Keep-Alive                ║
║                                                                 ║
║     🚀 http://localhost:${PORT}                                  ║
║     🔄 8x Keep-Alive (2s,5s,10s,15s,20s,25s,30s,35s)         ║
║     🔗 Otomatik Yeniden Bağlanma (30s)                         ║
║     💾 Veriler: data.json (kalıcı)                             ║
║     📱 Oturum Yenileme: Aktif                                  ║
║     ⏰ 7/24 Kesintisiz Çalışma                                 ║
╚═══════════════════════════════════════════════════════════════════╝
  `);
});