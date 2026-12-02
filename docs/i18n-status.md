# i18n Translation Status

## Vietnamese Translations

The Vietnamese translations in `messages/vi.json` include design copy imported from the product design specification. These strings are **provisional** and require review by a native Vietnamese speaker to ensure:

- Natural phrasing and grammar
- Appropriate tone and formality levels
- Correct use of regional terminology
- Consistency across the application

### Namespaces Requiring Review

All newly imported namespaces contain provisional Vietnamese translations:

- **Common**: General UI labels and actions
- **Level**: Badminton skill level labels and descriptions
- **Auth**: Authentication and sign-in flows
- **Prompt**: Onboarding and setup prompts
- **Profile**: User profile settings
- **Match**: Match listing, details, and roster
- **Guest**: Guest user join flows
- **Connect**: Account linking
- **Upgrade**: Guest-to-user conversion flows

### Validation

A translation validation script (`bun run i18n:check`) ensures:

- Key parity between Vietnamese and English
- Matching ICU MessageFormat variables
- No empty values
- No `Sample` namespace (design artifacts)

However, this script **cannot** validate the semantic accuracy or naturalness of the Vietnamese translations. Human review is required.

## Next Steps

1. Schedule a review session with a native Vietnamese speaker
2. Test the application with Vietnamese users to identify unclear or unnatural phrasing
3. Update translations based on feedback
4. Document any regional variations or alternatives considered
