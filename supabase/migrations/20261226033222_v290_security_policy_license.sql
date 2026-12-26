-- v2.9.0: Sync appVersion and add Security Policy & GPL-3.0 License metadata
UPDATE public.site_content
SET
  content = content
    || jsonb_build_object('appVersion', '2.9.0')
    || jsonb_build_object(
      'securityPolicy', jsonb_build_object(
        'enabled', true,
        'supportedVersion', '2.9.x',
        'unsupportedVersion', '< 2.9.0',
        'ackTimeline', 'Within 48 hours',
        'planTimeline', 'Within 5 business days',
        'advisoryUrl', 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard/security/advisories/new',
        'license', 'GPL-3.0',
        'licenseUrl', 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/LICENSE'
      )
    ),
  updated_at = now()
WHERE id = 'site';
