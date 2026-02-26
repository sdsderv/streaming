const Discord = require('discord.js-selfbot-v13');
const client = new Discord.Client({
  readyStatus: false,
  checkUpdate: false
});
const express = require('express');
const dashboardApp = require('./dashboard');


function formatTime() { 
  const date = new Date();
  const options = {
    timeZone: 'Africa/Tunis',
    hour12: true,
    hour: 'numeric',
    minute: 'numeric'
  };
  return new Intl.DateTimeFormat('en-US', options).format(date);
}

client.on('ready', async () => {
  console.clear();
    
  console.log(`${client.user.tag} `);
  // uptime will be computed relative to the current defined period

  // load optional app config (display name and link)
  let appCfg = {};
  try {
    appCfg = require('./config.json');
  } catch (e) {}

  const appIdToUse = (appCfg && appCfg.applicationId) ? appCfg.applicationId : '773582305079722034';
  const r = new Discord.RichPresence()
    .setApplicationId('1458899285994377226')
    .setType('STREAMING')
    .setURL('https://www.twitch.tv/wilson_jey') //Must be a youtube video link 
    .setName(appCfg.displayName || '𝑴𝒚 𝒓𝒆𝒂𝒍 𝒏𝒂𝒎𝒆 𝒊𝒔 𝙒𝙄𝙇𝙎𝙊𝙉 𝙅𝙀𝙔')
    .setDetails(`THE NAME IT SHOWS YOUR STREAMING [${formatTime()}]`)
    .setStartTimestamp(Date.now())
  r.addButton('Button 1', 'https://discord.gg/pSU8D9pDhM');
  r.addButton('Button 2', 'https://www.twitch.tv/wilson_jey');
  const largeImageFirstHalf = 'https://cdn.discordapp.com/banners/1395394218876338196/a_70c52e48f398218531bfc57e9985ed86.gif?size=1024';
  const largeImageSecondHalf = "https://cdn.discordapp.com/banners/1261009867641061397/a_29b11879a01a101e350695cbd96b9fbd.gif?size=1024";
  const largeImageThird = 'https://cdn.discordapp.com/avatars/1261009867641061397/a_86ed8c6a4c437cbcc9ea65d6c4a35b88.gif?size=1024';
  const smallImageFirstHalf = 'https://cdn.discordapp.com/emojis/939855428530098186.gif?size=96&quality=lossless';
  const smallImageSecondHalf = 'https://cdn.discordapp.com/emojis/939855428530098186.gif?size=96&quality=lossless';
  const smallImageThird = 'https://cdn.discordapp.com/emojis/939855428530098186.gif?size=96&quality=lossless';

  // Asset keys (uploaded in your Discord application) - if set, these will be used
  const largeAssetKey = appCfg.largeAssetKey || '';
  const smallAssetKey = appCfg.smallAssetKey || '';

  function getCurrentAssetInTunis() {
    const hourStr = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Tunis', hour12: false, hour: '2-digit' }).format(new Date());
    let hour = parseInt(hourStr, 10);
    if (hour >= 8 && hour < 18) {
      return 'first'; 
    }
    if (hour >= 18 && hour < 22) {
      return 'second'; 
    }
    
    if (hour >= 22 || hour < 8) {
      return 'third';
    }
    return 'first'; 
  }

  // return Tunis time parts (24-hour)
  function getTunisTimeParts() {
    const parts = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Tunis', hour12: false, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' }).formatToParts(new Date());
    const obj = {};
    for (const p of parts) {
      if (p.type !== 'literal') obj[p.type] = p.value;
    }
    return {
      year: parseInt(obj.year, 10),
      month: parseInt(obj.month, 10),
      day: parseInt(obj.day, 10),
      hour: parseInt(obj.hour, 10),
      minute: parseInt(obj.minute, 10),
      second: parseInt(obj.second, 10)
    };
  }

  // seconds elapsed since start of the current defined period
  function getElapsedSecondsInCurrentPeriod() {
    const { hour, minute, second } = getTunisTimeParts();
    const totalSeconds = hour * 3600 + minute * 60 + second;
    if (hour >= 8 && hour < 18) {
      // period 08:00 - 18:00
      return (hour - 8) * 3600 + minute * 60 + second;
    }
    if (hour >= 18 && hour < 22) {
      // period 18:00 - 22:00
      return (hour - 18) * 3600 + minute * 60 + second;
    }
    // period 22:00 - 08:00 (overnight)
    if (hour >= 22) {
      return (hour - 22) * 3600 + minute * 60 + second;
    }
    // hour < 8
    return (hour + 2) * 3600 + minute * 60 + second; // since 22 -> 24 is 2 hours
  }

  let prevAsset = getCurrentAssetInTunis();
  let baseState = '';
  let prevUptime = null;
  let prevMinute = null;
  function applyAssetAndState(asset) {
    if (asset === 'first') {
      if (largeAssetKey) r.setAssetsLargeImage(largeAssetKey); else r.setAssetsLargeImage(largeImageFirstHalf);
      if (smallAssetKey) r.setAssetsSmallImage(smallAssetKey); else r.setAssetsSmallImage(smallImageFirstHalf);
      baseState = 'I study';
      r.setState(baseState);
    } else if (asset === 'second') {
      if (largeAssetKey) r.setAssetsLargeImage(largeAssetKey); else r.setAssetsLargeImage(largeImageSecondHalf);
      if (smallAssetKey) r.setAssetsSmallImage(smallAssetKey); else r.setAssetsSmallImage(smallImageSecondHalf);
      baseState = 'in the forest';
      r.setState(baseState);
    } else {
      if (largeAssetKey) r.setAssetsLargeImage(largeAssetKey); else r.setAssetsLargeImage(largeImageThird);
      if (smallAssetKey) r.setAssetsSmallImage(smallAssetKey); else r.setAssetsSmallImage(smallImageThird);
      baseState = 'Im sleeping';
      r.setState(baseState);
    }
  }
  applyAssetAndState(prevAsset);

  setInterval(() => {
    const nowAsset = getCurrentAssetInTunis();
    if (nowAsset !== prevAsset) {
      prevAsset = nowAsset;
      // reset uptime/details so they restart for the new period
      prevUptime = null;
      prevMinute = null;
      applyAssetAndState(nowAsset);
      client.user.setActivity(r);
    }
  }, 60 * 1000); 

  client.user.setActivity(r);
  client.user.setPresence({ status: "idle" }); 

  const fs = require('fs');
  const path = require('path');
  setInterval(() => {
    // update uptime every second (elapsed within current period)
    const elapsedSec = getElapsedSecondsInCurrentPeriod();
    const hh = String(Math.floor(elapsedSec / 3600)).padStart(2, '0');
    const mm = String(Math.floor((elapsedSec % 3600) / 60)).padStart(2, '0');
    const ss = String(elapsedSec % 60).padStart(2, '0');
    const uptime = `${hh}:${mm}:${ss}`;

    if (uptime !== prevUptime) {
      r.setState(`${baseState} • ⏱ ${uptime}`);
      client.user.setActivity(r);
      prevUptime = uptime;
    }

    // update local-time details only when minute changes to avoid extra updates
    const newMinute = new Intl.DateTimeFormat('en-US', { timeZone: 'Africa/Tunis', hour12: true, hour: 'numeric', minute: 'numeric' }).format(new Date());
    if (newMinute !== prevMinute) {
      const newDetails = `𝒀𝒖𝒔𝒉𝒊 𝑲𝒂𝒕𝒐 [${newMinute}]`;
      r.setDetails(newDetails);
      client.user.setActivity(r);
      prevMinute = newMinute;
    }

    // Write status to status.json for dashboard
    const asset = prevAsset;
    const status = {
      details: r.details || '',
      state: r.state || '',
      time: newMinute,
      asset: asset
    };
    try {
      fs.writeFileSync(path.join(__dirname, 'status.json'), JSON.stringify(status, null, 2));
    } catch (e) {}
  }, 1000);
});
// Add interactive commands
client.on('messageCreate', async (msg) => {
  if (msg.author.id !== client.user.id) return; // Only respond to self
  if (!msg.content.startsWith('!')) return;
  const args = msg.content.slice(1).trim().split(/\s+/);
  const command = args.shift().toLowerCase();

  if (command === 'ping') {
    msg.channel.send('Pong!');
  } else if (command === 'help') {
    msg.channel.send('**Available commands:**\n!ping - Test bot response\n!help - Show this help message');
  }
});
// load token(s) from external file (token.json)
const cfg = require('./token.json');
let token = null;
if (process.env.TOKEN) {
  token = process.env.TOKEN;
} else if (typeof process.env.TOKEN_INDEX !== 'undefined') {
  const idx = Number(process.env.TOKEN_INDEX);
  if (!isNaN(idx) && Array.isArray(cfg.tokens) && cfg.tokens[idx]) token = cfg.tokens[idx];
}
if (!token) {
  if (Array.isArray(cfg.tokens) && cfg.tokens.length) token = cfg.tokens[0];
  else if (cfg.token) token = cfg.token;
}
if (!token) {
  console.error('No token provided. Set TOKEN env or add tokens to token.json');
  process.exit(1);
}
client.login(token);