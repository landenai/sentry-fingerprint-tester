# Sentry Fingerprinting Rules Tester

A standalone React web application for testing Sentry server-side fingerprinting rules against real events from the Sentry API.

## Features

- **Form-Based Rule Builder**: Simple interface to create fingerprinting rules without writing syntax
- **Real-Time Testing**: Fetch actual events from your Sentry organization
- **Fingerprint Evaluation**: See how your rules would group events
- **Visual Results**: View events grouped by computed fingerprints
- **Copy-Paste Ready**: Generate formatted rules ready for your Sentry configuration

## Quick Start

### Prerequisites

- Node.js 18+ and npm
- A Sentry account with access to an organization
- A Sentry API access token with `event:read` scope

### Installation

```bash
# Install dependencies
npm install

# Run development server
npm run dev

# Build for production
npm run build

# Preview production build
npm run preview
```

## Configuration

### 1. Get Your Sentry Access Token

1. Go to your Sentry account settings
2. Navigate to "Auth Tokens" or visit: `https://sentry.io/settings/account/api/auth-tokens/`
3. Create a new token with the `event:read` scope
4. Copy the token

### 2. Configure the Application

When you first open the application, you'll see a configuration panel:

- **Organization Slug**: Your Sentry organization identifier (found in URLs like `sentry.io/organizations/[your-org]/`)
- **Access Token**: Paste the token you created above

The configuration is saved in your browser's localStorage for convenience.

## Usage

### Building a Fingerprinting Rule

1. **Select a Field**: Choose which event field to match (e.g., `error.type`, `transaction`)
2. **Enter Matcher Value**: Specify the value or pattern to match
   - Exact match: `TypeError`
   - Wildcard: `*Connection*`
3. **Define Fingerprint Template**: Specify how to group matching events
   - Use variables: `{{ error.type }}, {{ transaction }}`
   - Mix with literals: `custom-group, {{ error.type }}`

### Testing Your Rule

1. Click "Test Rule" to:
   - Fetch matching events from Sentry
   - Evaluate fingerprints for each event
   - Group events by computed fingerprint
2. View results in two sections:
   - **Fingerprint Groups**: Events grouped by their computed fingerprint
   - **All Events**: Complete list of fetched events with their fingerprints

### Example Rules

#### Group all database errors by transaction
```
Selector: error.type
Matcher: DatabaseError
Fingerprint: db-error, {{ transaction }}
```

**Result**: `error.type:DatabaseError -> db-error, {{ transaction }}`

#### Group connection errors together
```
Selector: error.value
Matcher: *Connection*
Fingerprint: connection-error, {{ error.type }}
```

**Result**: `error.value:*Connection* -> connection-error, {{ error.type }}`

#### Group by error type and transaction
```
Selector: error.type
Matcher: ValueError
Fingerprint: {{ error.type }}, {{ transaction }}
```

**Result**: `error.type:ValueError -> {{ error.type }}, {{ transaction }}`

## Available Selectors

- `error.type` - Error class/type (e.g., "TypeError", "DatabaseError")
- `error.value` - Error message
- `transaction` - Transaction name (e.g., "/api/users")
- `level` - Error level (error, warning, info)
- `logger` - Logger name
- `tags[environment]` - Environment tag
- `tags[release]` - Release tag
- `tags[user]` - User tag
- `platform` - Platform (e.g., javascript, python)
- `message` - Event message

## Available Variables

Use these in your fingerprint templates:

- `{{ default }}` - Use Sentry's default fingerprinting
- `{{ error.type }}` - Error type/class name
- `{{ error.value }}` - Error message
- `{{ transaction }}` - Transaction name
- `{{ level }}` - Error level
- `{{ logger }}` - Logger name
- `{{ message }}` - Event message
- `{{ platform }}` - Platform identifier

## Architecture

### Tech Stack

- **React 18** - UI framework
- **TypeScript** - Type safety
- **Vite** - Build tool
- **Tailwind CSS v3** - Styling
- **class-variance-authority** - Component variants

### Project Structure

```
src/
├── components/
│   ├── ui/                 # Reusable UI components
│   ├── config/             # Auth/config components
│   ├── rule-builder/       # Rule form and display
│   ├── events/             # Event list components
│   └── results/            # Results display
├── lib/
│   ├── api/                # Sentry API client
│   ├── fingerprinting/     # Rule builder and evaluator
│   └── utils/              # Utility functions
├── hooks/                  # Custom React hooks
├── contexts/               # React contexts
└── App.tsx                 # Main application
```

### Key Files

- `lib/fingerprinting/rule-builder.ts` - Rule query building and formatting
- `lib/fingerprinting/evaluator.ts` - Fingerprint variable substitution
- `lib/api/sentry-client.ts` - Sentry Events API integration
- `hooks/use-rule-tester.ts` - Orchestrates the testing workflow
- `components/rule-builder/rule-form.tsx` - Rule input form
- `components/results/grouping-results.tsx` - Results display

## How It Works

1. **Build Query**: Converts form inputs to Sentry query format
   - Input: `{ selector: "error.type", matcherValue: "TypeError" }`
   - Output: `error.type:TypeError`

2. **Fetch Events**: Queries Sentry Events API
   - Uses the built query to filter events
   - Returns up to 50 matching events from the last 7 days

3. **Evaluate Fingerprints**: Replaces variables with actual values
   - Template: `{{ error.type }}, {{ transaction }}`
   - Event: `{ "error.type": "TypeError", "transaction": "/api/users" }`
   - Result: `["TypeError", "/api/users"]`

4. **Group Events**: Groups events by computed fingerprint
   - Events with identical fingerprints are grouped together
   - Shows count and details for each group

## API Integration

The application uses the Sentry Events API directly:

```
GET /api/0/organizations/{org}/events/
?dataset=errors
&query=error.type:TypeError
&statsPeriod=7d
&per_page=50
```

**Note**: This tool uses the Events API, not the Issues API. It fetches individual events and computes fingerprints client-side.

## Limitations

- Currently supports the `errors` dataset only
- Fetches up to 50 events per test
- Time range fixed to last 7 days
- Client-side fingerprint evaluation (matches Sentry's logic but may differ slightly)

## Development

### Running Tests

```bash
npm run test
```

### Type Checking

```bash
npm run tsc
```

### Linting

```bash
npm run lint
```

## Troubleshooting

### "Not authenticated" Error

Make sure you've:
1. Created a Sentry access token with `event:read` scope
2. Entered your organization slug correctly
3. Saved the configuration

### "No events found" Error

This means no events matched your rule criteria. Try:
- Broadening your matcher (use wildcards like `*error*`)
- Checking if events exist in your project for the selected field
- Adjusting the time range (currently 7 days)

### API Errors

- **401/403**: Check your access token permissions
- **404**: Verify your organization slug
- **429**: Rate limited, wait a moment and try again

## Resources

- [Sentry Fingerprinting Rules Documentation](https://docs.sentry.io/product/data-management-settings/event-grouping/fingerprint-rules/)
- [Sentry Events API Documentation](https://docs.sentry.io/api/events/)
- [Sentry Query Syntax](https://docs.sentry.io/product/sentry-basics/search/)

## License

MIT

## Contributing

This is a development tool. Feel free to extend it with:
- Support for spans and logs datasets
- Adjustable time ranges
- Multiple rules testing
- Export/import rule configurations
- Integration with Sentry project settings
