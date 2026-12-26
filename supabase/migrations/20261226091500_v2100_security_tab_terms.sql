-- v2.10.0: Bump appVersion and update Security Policy (2.10.x) with Terms & Conditions metadata
UPDATE public.site_content
SET
  content = content
    || jsonb_build_object('appVersion', '2.10.0')
    || jsonb_build_object(
      'securityPolicy', jsonb_build_object(
        'enabled', true,
        'supportedVersion', '2.10.x',
        'unsupportedVersion', '< 2.10.0',
        'ackTimeline', 'Within 48 hours',
        'planTimeline', 'Within 5 business days',
        'advisoryUrl', 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard/security/advisories/new',
        'license', 'GPL-3.0',
        'licenseUrl', 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/LICENSE',
        'termsUrl', 'https://github.com/Hariharasudhan008-R/kkc-village-dashboard/blob/main/TERMS.md',
        'termsSummary', 'By using Karuppukurichi Village Dashboard, you agree to these community terms:'
      )
    ),
  updated_at = now()
WHERE id = 'site';
