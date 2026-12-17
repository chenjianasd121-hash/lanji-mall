-- Apply only to the upstream sample rows, preserving merchant identities and unrelated settings.
SET NAMES utf8mb4;
START TRANSACTION;
UPDATE li_setting
SET setting_value = JSON_SET(setting_value,
    '$.siteName', '岚集 LANJI', '$.copyrightOwner', '岚集 LANJI',
    '$.icp', '', '$.companyName', '', '$.companyUrl', '', '$.website', '',
    '$.domainLogo', '/brand/lanji.svg', '$.buyerSideLogo', '/brand/lanji.svg', '$.storeSideLogo', '/brand/lanji.svg',
    '$.domainIcon', '/brand/mark.svg', '$.buyerSideIcon', '/brand/mark.svg', '$.storeSideIcon', '/brand/mark.svg')
WHERE id = 'BASE_SETTING'
  AND JSON_UNQUOTE(JSON_EXTRACT(setting_value, '$.siteName')) = 'lilishop'
  AND JSON_UNQUOTE(JSON_EXTRACT(setting_value, '$.icp')) = '京ICP备20009696号-1'
  AND JSON_UNQUOTE(JSON_EXTRACT(setting_value, '$.companyName')) = '北京宏业汇成科技有限公司';

UPDATE li_page_data
SET page_data = JSON_SET(page_data,
    '$.list[1].components[0].options.logoUrl', '/brand/lanji.svg',
    '$.list[10].components[0].options.icpText', '',
    '$.list[10].components[0].options.icpLink', '',
    '$.list[10].components[0].options.copyright', '岚集 LANJI')
WHERE id = 2115743299818201089
  AND JSON_UNQUOTE(JSON_EXTRACT(page_data, '$.list[10].components[0].options.icpText')) = '京ICP备20009696号-1'
  AND JSON_UNQUOTE(JSON_EXTRACT(page_data, '$.list[1].components[0].options.logoUrl')) = 'https://lilishop-pc.oss-cn-beijing.aliyuncs.com/static/logo/logo.png';
COMMIT;
