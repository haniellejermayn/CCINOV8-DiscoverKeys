// The discoverkeys theme. `astryx experimental theme editor` wrote this file once and never changes it again.
// The checked settings live in discoverkeys.settings.json and the generated discoverkeys.settings.ts;
// change them with `astryx experimental theme editor set discoverkeys ...`. Add your own changes below: they win over the settings.
import {defineTheme} from '@astryxdesign/core/theme';
import {discoverkeysSettings} from './discoverkeys.settings';

export const discoverkeysTheme = defineTheme({
  extends: discoverkeysSettings,
  name: 'discoverkeys',
});
