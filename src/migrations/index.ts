import * as migration_20250801_201804 from './20250801_201804';
import * as migration_20251230_185302 from './20251230_185302';
import * as migration_20260102_220803 from './20260102_220803';
import * as migration_20260104_214351 from './20260104_214351';
import * as migration_20260108_181702 from './20260108_181702';
import * as migration_20260124_093816 from './20260124_093816';
import * as migration_20260216_150700 from './20260216_150700';
import * as migration_20260408_182902 from './20260408_182902';
import * as migration_20260408_202943 from './20260408_202943';
import * as migration_20260702_221932_remove_footer_global from './20260702_221932_remove_footer_global';
import * as migration_20260926_213954_payload_3_90_upgrade from './20260926_213954_payload_3_90_upgrade';
import * as migration_20260927_171656_streak_studio from './20260927_171656_streak_studio';
import * as migration_20260927_173548_sections_and_run from './20260927_173548_sections_and_run';
import * as migration_20260927_175225_opening_intro_contents from './20260927_175225_opening_intro_contents';
import * as migration_20260927_180824_ask from './20260927_180824_ask';
import * as migration_20260929_013625_ask_suggestions from './20260929_013625_ask_suggestions';
import * as migration_20260929_162031_contact_page from './20260929_162031_contact_page';
import * as migration_20260929_172901_mcp_api_keys from './20260929_172901_mcp_api_keys';
import * as migration_20260930_140439_figures from './20260930_140439_figures';
import * as migration_20260930_154412_carousel_split from './20260930_154412_carousel_split';
import * as migration_20260930_170149_carousel_tabs from './20260930_170149_carousel_tabs';
import * as migration_20260930_181644_carousel_tabs_header from './20260930_181644_carousel_tabs_header';
import * as migration_20261001_232240_band_theme_roles from './20261001_232240_band_theme_roles';
import * as migration_20261002_000427_block_type_scale from './20261002_000427_block_type_scale';
import * as migration_20261004_142345_work_hero from './20261004_142345_work_hero';
import * as migration_20261004_144246_clients_taxonomy from './20261004_144246_clients_taxonomy';
import * as migration_20261004_184000_carousel_tabs_deck_style from './20261004_184000_carousel_tabs_deck_style';
import * as migration_20261006_203301_works_index_global from './20261006_203301_works_index_global';
import * as migration_20261007_163506_posts_external_source from './20261007_163506_posts_external_source';
import * as migration_20261007_191027_post_hero_editorial from './20261007_191027_post_hero_editorial';
import * as migration_20261007_195634_link_index_page from './20261007_195634_link_index_page';
import * as migration_20261007_214502_media_sizes_sweep from './20261007_214502_media_sizes_sweep';
import * as migration_20261008_021338_capabilities_taxonomy from './20261008_021338_capabilities_taxonomy';
import * as migration_20261012_173742_aeo_site_info from './20261012_173742_aeo_site_info';
import * as migration_20261012_200421_works_live_site_link from './20261012_200421_works_live_site_link';
import * as migration_20261013_140251_streak_look_ground from './20261013_140251_streak_look_ground';
import * as migration_20261015_010159_site_info_affiliations from './20261015_010159_site_info_affiliations';
import * as migration_20261015_011036_mcp_site_tools from './20261015_011036_mcp_site_tools';
import * as migration_20261015_150822_contact_page_cv from './20261015_150822_contact_page_cv';
import * as migration_20261015_163350_contact_page_recommended from './20261015_163350_contact_page_recommended';
import * as migration_20261017_211828_videos from './20261017_211828_videos';
import * as migration_20261021_161707_studio_stills from './20261021_161707_studio_stills';
import * as migration_20261024_203357_home_global from './20261024_203357_home_global';
import * as migration_20261028_185828_members_and_visibility from './20261028_185828_members_and_visibility';
import * as migration_20261115_215255_app_download_block from './20261115_215255_app_download_block';
import * as migration_20261118_001751_aim_field_heroes from './20261118_001751_aim_field_heroes';
import * as migration_20261118_233456_lift_hero_step_list_split_list from './20261118_233456_lift_hero_step_list_split_list';
import * as migration_20261119_182549_media_list_block from './20261119_182549_media_list_block';
import * as migration_20261119_184153_cta_link_block from './20261119_184153_cta_link_block';
import * as migration_20261119_192439_posts_index_global from './20261119_192439_posts_index_global';
import * as migration_20261119_214034_cta_link_page_media from './20261119_214034_cta_link_page_media';
import * as migration_20261202_215624_explorable_bespoke_figures from './20261202_215624_explorable_bespoke_figures';

export const migrations = [
  {
    up: migration_20250801_201804.up,
    down: migration_20250801_201804.down,
    name: '20250801_201804',
  },
  {
    up: migration_20251230_185302.up,
    down: migration_20251230_185302.down,
    name: '20251230_185302',
  },
  {
    up: migration_20260102_220803.up,
    down: migration_20260102_220803.down,
    name: '20260102_220803',
  },
  {
    up: migration_20260104_214351.up,
    down: migration_20260104_214351.down,
    name: '20260104_214351',
  },
  {
    up: migration_20260108_181702.up,
    down: migration_20260108_181702.down,
    name: '20260108_181702',
  },
  {
    up: migration_20260124_093816.up,
    down: migration_20260124_093816.down,
    name: '20260124_093816',
  },
  {
    up: migration_20260216_150700.up,
    down: migration_20260216_150700.down,
    name: '20260216_150700',
  },
  {
    up: migration_20260408_182902.up,
    down: migration_20260408_182902.down,
    name: '20260408_182902',
  },
  {
    up: migration_20260408_202943.up,
    down: migration_20260408_202943.down,
    name: '20260408_202943',
  },
  {
    up: migration_20260702_221932_remove_footer_global.up,
    down: migration_20260702_221932_remove_footer_global.down,
    name: '20260702_221932_remove_footer_global',
  },
  {
    up: migration_20260926_213954_payload_3_90_upgrade.up,
    down: migration_20260926_213954_payload_3_90_upgrade.down,
    name: '20260926_213954_payload_3_90_upgrade',
  },
  {
    up: migration_20260927_171656_streak_studio.up,
    down: migration_20260927_171656_streak_studio.down,
    name: '20260927_171656_streak_studio',
  },
  {
    up: migration_20260927_173548_sections_and_run.up,
    down: migration_20260927_173548_sections_and_run.down,
    name: '20260927_173548_sections_and_run',
  },
  {
    up: migration_20260927_175225_opening_intro_contents.up,
    down: migration_20260927_175225_opening_intro_contents.down,
    name: '20260927_175225_opening_intro_contents',
  },
  {
    up: migration_20260927_180824_ask.up,
    down: migration_20260927_180824_ask.down,
    name: '20260927_180824_ask',
  },
  {
    up: migration_20260929_013625_ask_suggestions.up,
    down: migration_20260929_013625_ask_suggestions.down,
    name: '20260929_013625_ask_suggestions',
  },
  {
    up: migration_20260929_162031_contact_page.up,
    down: migration_20260929_162031_contact_page.down,
    name: '20260929_162031_contact_page',
  },
  {
    up: migration_20260929_172901_mcp_api_keys.up,
    down: migration_20260929_172901_mcp_api_keys.down,
    name: '20260929_172901_mcp_api_keys',
  },
  {
    up: migration_20260930_140439_figures.up,
    down: migration_20260930_140439_figures.down,
    name: '20260930_140439_figures',
  },
  {
    up: migration_20260930_154412_carousel_split.up,
    down: migration_20260930_154412_carousel_split.down,
    name: '20260930_154412_carousel_split',
  },
  {
    up: migration_20260930_170149_carousel_tabs.up,
    down: migration_20260930_170149_carousel_tabs.down,
    name: '20260930_170149_carousel_tabs',
  },
  {
    up: migration_20260930_181644_carousel_tabs_header.up,
    down: migration_20260930_181644_carousel_tabs_header.down,
    name: '20260930_181644_carousel_tabs_header',
  },
  {
    up: migration_20261001_232240_band_theme_roles.up,
    down: migration_20261001_232240_band_theme_roles.down,
    name: '20261001_232240_band_theme_roles',
  },
  {
    up: migration_20261002_000427_block_type_scale.up,
    down: migration_20261002_000427_block_type_scale.down,
    name: '20261002_000427_block_type_scale',
  },
  {
    up: migration_20261004_142345_work_hero.up,
    down: migration_20261004_142345_work_hero.down,
    name: '20261004_142345_work_hero',
  },
  {
    up: migration_20261004_144246_clients_taxonomy.up,
    down: migration_20261004_144246_clients_taxonomy.down,
    name: '20261004_144246_clients_taxonomy',
  },
  {
    up: migration_20261004_184000_carousel_tabs_deck_style.up,
    down: migration_20261004_184000_carousel_tabs_deck_style.down,
    name: '20261004_184000_carousel_tabs_deck_style',
  },
  {
    up: migration_20261006_203301_works_index_global.up,
    down: migration_20261006_203301_works_index_global.down,
    name: '20261006_203301_works_index_global',
  },
  {
    up: migration_20261007_163506_posts_external_source.up,
    down: migration_20261007_163506_posts_external_source.down,
    name: '20261007_163506_posts_external_source',
  },
  {
    up: migration_20261007_191027_post_hero_editorial.up,
    down: migration_20261007_191027_post_hero_editorial.down,
    name: '20261007_191027_post_hero_editorial',
  },
  {
    up: migration_20261007_195634_link_index_page.up,
    down: migration_20261007_195634_link_index_page.down,
    name: '20261007_195634_link_index_page',
  },
  {
    up: migration_20261007_214502_media_sizes_sweep.up,
    down: migration_20261007_214502_media_sizes_sweep.down,
    name: '20261007_214502_media_sizes_sweep',
  },
  {
    up: migration_20261008_021338_capabilities_taxonomy.up,
    down: migration_20261008_021338_capabilities_taxonomy.down,
    name: '20261008_021338_capabilities_taxonomy',
  },
  {
    up: migration_20261012_173742_aeo_site_info.up,
    down: migration_20261012_173742_aeo_site_info.down,
    name: '20261012_173742_aeo_site_info',
  },
  {
    up: migration_20261012_200421_works_live_site_link.up,
    down: migration_20261012_200421_works_live_site_link.down,
    name: '20261012_200421_works_live_site_link',
  },
  {
    up: migration_20261013_140251_streak_look_ground.up,
    down: migration_20261013_140251_streak_look_ground.down,
    name: '20261013_140251_streak_look_ground',
  },
  {
    up: migration_20261015_010159_site_info_affiliations.up,
    down: migration_20261015_010159_site_info_affiliations.down,
    name: '20261015_010159_site_info_affiliations',
  },
  {
    up: migration_20261015_011036_mcp_site_tools.up,
    down: migration_20261015_011036_mcp_site_tools.down,
    name: '20261015_011036_mcp_site_tools',
  },
  {
    up: migration_20261015_150822_contact_page_cv.up,
    down: migration_20261015_150822_contact_page_cv.down,
    name: '20261015_150822_contact_page_cv',
  },
  {
    up: migration_20261015_163350_contact_page_recommended.up,
    down: migration_20261015_163350_contact_page_recommended.down,
    name: '20261015_163350_contact_page_recommended',
  },
  {
    up: migration_20261017_211828_videos.up,
    down: migration_20261017_211828_videos.down,
    name: '20261017_211828_videos',
  },
  {
    up: migration_20261021_161707_studio_stills.up,
    down: migration_20261021_161707_studio_stills.down,
    name: '20261021_161707_studio_stills',
  },
  {
    up: migration_20261024_203357_home_global.up,
    down: migration_20261024_203357_home_global.down,
    name: '20261024_203357_home_global',
  },
  {
    up: migration_20261028_185828_members_and_visibility.up,
    down: migration_20261028_185828_members_and_visibility.down,
    name: '20261028_185828_members_and_visibility',
  },
  {
    up: migration_20261115_215255_app_download_block.up,
    down: migration_20261115_215255_app_download_block.down,
    name: '20261115_215255_app_download_block',
  },
  {
    up: migration_20261118_001751_aim_field_heroes.up,
    down: migration_20261118_001751_aim_field_heroes.down,
    name: '20261118_001751_aim_field_heroes',
  },
  {
    up: migration_20261118_233456_lift_hero_step_list_split_list.up,
    down: migration_20261118_233456_lift_hero_step_list_split_list.down,
    name: '20261118_233456_lift_hero_step_list_split_list',
  },
  {
    up: migration_20261119_182549_media_list_block.up,
    down: migration_20261119_182549_media_list_block.down,
    name: '20261119_182549_media_list_block',
  },
  {
    up: migration_20261119_184153_cta_link_block.up,
    down: migration_20261119_184153_cta_link_block.down,
    name: '20261119_184153_cta_link_block',
  },
  {
    up: migration_20261119_192439_posts_index_global.up,
    down: migration_20261119_192439_posts_index_global.down,
    name: '20261119_192439_posts_index_global',
  },
  {
    up: migration_20261119_214034_cta_link_page_media.up,
    down: migration_20261119_214034_cta_link_page_media.down,
    name: '20261119_214034_cta_link_page_media',
  },
  {
    up: migration_20261202_215624_explorable_bespoke_figures.up,
    down: migration_20261202_215624_explorable_bespoke_figures.down,
    name: '20261202_215624_explorable_bespoke_figures'
  },
];
