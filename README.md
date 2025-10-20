# Anti-Martingale Frontend

A real-time multiplayer cryptocurrency-themed crash game simulator built with React 19 and TypeScript. Players bet on a rising multiplier and must cash out before the market "crashes" (rug pull simulation).

## Features

- **Real-time Multiplayer**: WebSocket-based synchronization across all connected players
- **Three Game Phases**:
  - **Betting Phase**: Players place bets before the round starts
  - **Cashout Phase**: Multiplier increases in real-time, players lock in profits
  - **Crash Phase**: Market crashes, remaining players lose their bets
- **Live Statistics Dashboard**: Track house edge, max multiplier, total rounds, and more
- **Game Notifications**: Real-time alerts for player actions, winners, and rug pulls
- **Persistent User Sessions**: Automatic login with local storage
- **Responsive Balance Updates**: Visual feedback for balance changes
- **Provably Fair Ready**: Infrastructure for provably fair game mechanics

## Tech Stack

- React 19.0.0
- TypeScript 4.9.5
- WebSocket for real-time communication
- React Router 7.1.5
- Lucide React for icons
- Create React App 5.0.1

## Prerequisites

- Node.js (v16 or higher recommended)
- npm or yarn
- Backend WebSocket server (see configuration below)

## Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd anti-martingale-frontend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables (optional):

Create a `.env` file in the root directory:
```env
# Backend WebSocket configuration
REACT_APP_BACKEND_WS_URL=ws://localhost
REACT_APP_BACKEND_WS_PORT=8080

# Backend API configuration (for stats)
REACT_APP_BACKEND_API_URL=http://localhost
REACT_APP_BACKEND_API_PORT=8080
```

If not specified, the app will attempt to connect to the backend on the same host.

## Development

Run the development server:
```bash
npm start
```

The app will open at [http://localhost:3000](http://localhost:3000).

The page reloads automatically when you make edits. Lint errors appear in the console.

## Building for Production

Build the optimized production bundle:
```bash
npm run build
```

The production-ready files will be in the `build/` folder. The build is minified and optimized for best performance.

## Testing

Run the test suite:
```bash
npm test
```

Launches the test runner in interactive watch mode.

## Project Structure

```
src/
├── App.tsx                    # Main game component with WebSocket logic
├── App.css                    # Main game styles
├── Stats.tsx                  # Statistics dashboard component
├── Stats.css                  # Statistics page styles
├── GameNotifications.tsx      # Real-time notification system
├── GameNotifications.module.css
├── index.tsx                  # App entry point with routing
└── index.css                  # Global styles
```

## Game Flow

1. **Connection**: Players automatically connect via WebSocket and receive a unique ID
2. **Betting Phase**: Players choose bet amount and place bets (countdown timer)
3. **Cashout Phase**: Multiplier increases exponentially, players can lock in profits
4. **Crash Phase**: Market crashes at random multiplier, settling all bets
5. **Results**: Winners receive payouts, losers lose their bets, cycle repeats

## Configuration

### WebSocket Events

The frontend handles these WebSocket events:
- `login_confirmed`: Initial connection and user ID assignment
- `phase`: Phase transitions and countdown updates
- `multiplier`: Real-time multiplier updates
- `balance`: Player balance updates
- `bet_amount`: Bet confirmation
- `result`: Round result and profit/loss
- `lock_multi`: Cashout confirmation
- `online_player_list`: Connected players list
- `winner`: Winner notifications
- `provably_fair`: Game fairness verification data

### User Actions

Players send these WebSocket actions:
- `login`: Authenticate with stored user ID
- `bet`: Place a bet with specified amount
- `cashout`: Lock in current multiplier during cashout phase

## Browser Support

Production builds support:
- \>0.2% market share
- Not dead browsers
- Not Opera Mini

Development supports:
- Latest Chrome
- Latest Firefox
- Latest Safari

## License

Private project

## Notes

- User sessions persist in localStorage as `USER_ID`
- Balance automatically adjusts suggested bet amount to 50% of available balance
- The UI is primarily in Traditional Chinese (台灣正體中文)
- Game designed with anti-martingale betting strategy in mind
