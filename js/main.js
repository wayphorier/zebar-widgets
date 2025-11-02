import * as zebar from './vendor/zebar.mjs'
import './vendor/alpinejs@3.min.js'

const initStore = (name) => {
  Alpine.store(name, {
    _value: undefined,
    get() {
      return this._value
    },
    set(value) {
      this._value = value
    },
  });
}

document.addEventListener('alpine:init', () => {
  initStore('glazewm');
  initStore('date');
  initStore('media');
  initStore('network');
  initStore('cpu');
  initStore('memory');
  initStore('weather');
  initStore('keyboard');
  initStore('systray');
});

const providers = zebar.createProviderGroup({
  network: { type: 'network' },
  glazewm: { type: 'glazewm' },
  cpu: { type: 'cpu' },
  date: { type: 'date', formatting: 'EEE d MMMM yyyy t', locale: 'ru-ru' },
  battery: { type: 'battery' },
  memory: { type: 'memory' },
  weather: { type: 'weather' },
  media: { type: 'media' },
  keyboard: { type: 'keyboard' },
  systray: { type: 'systray' },
});

providers.onOutput(() => {
  const {
    glazewm,
    date,
    media,
    network,
    cpu,
    memory,
    weather,
    keyboard,
  } = providers.outputMap

  if (glazewm) Alpine.store('glazewm').set(glazewm);

  if (date?.formatted) {
    const [weekday, day, month, year, time] = date.formatted.split(' ');
    Alpine.store('date').set({
      weekday,
      day,
      month,
      year,
      time,
    })
  }

  if (media) {
    const currentSession = media.currentSession;
    const title = currentSession?.title || '';
    Alpine.store('media').set({
      currentSession,
      title: title.length > 50 ? `${title.slice(0, 50)}...` : title,
      isPlaying: currentSession?.isPlaying,
      previous: () => media.previous(),
      next: () => media.next(),
      togglePlayPause: () => media.togglePlayPause(),
    });
  }

  if (network) Alpine.store('network').set(network);
  if (cpu) Alpine.store('cpu').set(cpu);
  if (memory) Alpine.store('memory').set(memory);
  if (weather) Alpine.store('weather').set(weather);
  if (weather) console.log('WEATHER', weather); // TODO: Delete console log;
  if (keyboard) Alpine.store('keyboard').set(keyboard.layout?.slice(0, 5) || '');

  if (media) {
    console.log('MEDIA', media); // TODO: Delete console log
  }
});

/**
 * Helpers
 */
// Get icon to show for current network status.
function getNetworkIcon(networkOutput) {
  switch (networkOutput.defaultInterface?.type) {
    case 'ethernet':
      return `<i class="nf nf-md-ethernet_cable"></i>`;
    case 'wifi':
      if (networkOutput.defaultGateway?.signalStrength >= 80) {
        return `<i class="nf nf-md-wifi_strength_4"></i>`;
      } else if (
        networkOutput.defaultGateway?.signalStrength >= 65
      ) {
        return `<i class="nf nf-md-wifi_strength_3"></i>`;
      } else if (
        networkOutput.defaultGateway?.signalStrength >= 40
      ) {
        return `<i class="nf nf-md-wifi_strength_2"></i>`;
      } else if (
        networkOutput.defaultGateway?.signalStrength >= 25
      ) {
        return `<i class="nf nf-md-wifi_strength_1"></i>`;
      } else {
        return `<i class="nf nf-md-wifi_strength_outline"></i>`;
      }
    default:
      return `<i class="nf nf-md-wifi_strength_off_outline"></i>`;
  };
};
window.getNetworkIcon = getNetworkIcon;

// Get icon to show for how much of the battery is charged.
function getBatteryIcon(batteryOutput) {
  if (batteryOutput.chargePercent > 90)
    return `<i class="nf nf-fa-battery_4"></i>`;
  if (batteryOutput.chargePercent > 70)
    return `<i class="nf nf-fa-battery_3"></i>`;
  if (batteryOutput.chargePercent > 40)
    return `<i class="nf nf-fa-battery_2"></i>`;
  if (batteryOutput.chargePercent > 20)
    return `<i class="nf nf-fa-battery_1"></i>`;
  return `<i class="nf nf-fa-battery_0"></i>`;
};
window.getBatteryIcon = getBatteryIcon;

// Get icon to show for current weather status.
function getWeatherIcon(weatherOutput) {
  switch (weatherOutput.status) {
    case 'clear_day':
      return `<i class="nf nf-weather-day_sunny"></i>`;
    case 'clear_night':
      return `<i class="nf nf-weather-night_clear"></i>`;
    case 'cloudy_day':
      return `<i class="nf nf-weather-day_cloudy"></i>`;
    case 'cloudy_night':
      return `<i class="nf nf-weather-night_alt_cloudy"></i>`;
    case 'light_rain_day':
      return `<i class="nf nf-weather-day_sprinkle"></i>`;
    case 'light_rain_night':
      return `<i class="nf nf-weather-night_alt_sprinkle"></i>`;
    case 'heavy_rain_day':
      return `<i class="nf nf-weather-day_rain"></i>`;
    case 'heavy_rain_night':
      return `<i class="nf nf-weather-night_alt_rain"></i>`;
    case 'snow_day':
      return `<i class="nf nf-weather-day_snow"></i>`;
    case 'snow_night':
      return `<i class="nf nf-weather-night_alt_snow"></i>`;
    case 'thunder_day':
      return `<i class="nf nf-weather-day_lightning"></i>`;
    case 'thunder_night':
      return `<i class="nf nf-weather-night_alt_lightning"></i>`;
  };
};
window.getWeatherIcon = getWeatherIcon;

function getKeyboardLayoutIcon() {
  switch (Alpine.store('keyboard').get()) {
    case 'ru-RU':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path fill="#CE2028" d="M36 27a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4v-4h36z"/><path fill="#22408C" d="M0 13h36v10H0z"/><path fill="#EEE" d="M32 5H4a4 4 0 0 0-4 4v4h36V9a4 4 0 0 0-4-4"/></svg>`;
    case 'en-US':
      return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 36 36"><path fill="#B22334" d="M35.445 7C34.752 5.809 33.477 5 32 5H18v2zM0 25h36v2H0zm18-8h18v2H18zm0-4h18v2H18zM0 21h36v2H0zm4 10h28c1.477 0 2.752-.809 3.445-2H.555c.693 1.191 1.968 2 3.445 2M18 9h18v2H18z"/><path fill="#EEE" d="M.068 27.679q.025.14.059.277q.04.15.092.296c.089.259.197.509.333.743L.555 29h34.89l.002-.004a4 4 0 0 0 .332-.741a4 4 0 0 0 .152-.576c.041-.22.069-.446.069-.679H0c0 .233.028.458.068.679M0 23h36v2H0zm0-4v2h36v-2H18zm18-4h18v2H18zm0-4h18v2H18zM.555 7l-.003.005zM.128 8.044c.025-.102.06-.199.092-.297a4 4 0 0 0-.092.297M18 9h18c0-.233-.028-.459-.069-.68a3.6 3.6 0 0 0-.153-.576A4 4 0 0 0 35.445 7H18z"/><path fill="#3C3B6E" d="M18 5H4a4 4 0 0 0-4 4v10h18z"/><path fill="#FFF" d="m2.001 7.726l.618.449l-.236.725L3 8.452l.618.448l-.236-.725L4 7.726h-.764L3 7l-.235.726zm2 2l.618.449l-.236.725l.617-.448l.618.448l-.236-.725L6 9.726h-.764L5 9l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L9 9l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L13 9l-.235.726zm-8 4l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L5 13l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L9 13l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L13 13l-.235.726zm-6-6l.618.449l-.236.725L7 8.452l.618.448l-.236-.725L8 7.726h-.764L7 7l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L11 7l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L15 7l-.235.726zm-12 4l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L3 11l-.235.726zM6.383 12.9L7 12.452l.618.448l-.236-.725l.618-.449h-.764L7 11l-.235.726h-.764l.618.449zm3.618-1.174l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L11 11l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L15 11l-.235.726zm-12 4l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L3 15l-.235.726zM6.383 16.9L7 16.452l.618.448l-.236-.725l.618-.449h-.764L7 15l-.235.726h-.764l.618.449zm3.618-1.174l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L11 15l-.235.726zm4 0l.618.449l-.236.725l.617-.448l.618.448l-.236-.725l.618-.449h-.764L15 15l-.235.726z"/></svg>`;
    default:
      return keyboardLayout;
  };
};
window.getKeyboardLayoutIcon = getKeyboardLayoutIcon;
