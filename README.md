# GhostSignal

### Secure, Offline-First Communication Through QR Codes

GhostSignal is a privacy-focused emergency communication Progressive Web Application (PWA) designed to enable secure message exchange between devices through QR codes.

The project explores an alternative approach to communication when conventional internet-dependent messaging services may not be available or reliable. Instead of relying on a conventional messaging server for message delivery, GhostSignal uses QR codes as a physical bridge between devices, combined with cryptographic identity verification, encrypted messaging and local data storage.

The goal is simple: **make private, identity-verified communication possible through a simple QR-based workflow.**

---

## The Problem

During emergencies, internet connectivity and conventional communication services may become unreliable or inaccessible. At the same time, exchanging sensitive information with an unknown person introduces privacy and security concerns.

GhostSignal addresses these challenges by exploring a communication model that:
- Does not depend on a conventional messaging server for QR-based message transfer.
- Allows users to exchange identities through QR codes.
- Provides cryptographic verification of contacts and messages.
- Encrypts messages before transferring them.
- Stores application data locally on the user's device.

## Features

### 1. Cryptographic Identity Management
- Generate a local cryptographic identity.
- Create public identity information and a unique fingerprint.
- Store identity information locally using IndexedDB.
- Keep private keys within the cryptographic and storage layers.

### 2. QR-Based Contact Pairing
- Generate identity QR codes for sharing public identity information.
- Scan another user's identity QR code.
- Import and save contacts locally.
- Display fingerprints for manual comparison.
- Require explicit fingerprint confirmation before trusting a contact.
- Manage and remove saved contacts.

### 3. Encrypted Messaging
- Compose messages for saved contacts.
- Choose message priorities.
- Encrypt outgoing messages.
- Digitally sign outgoing message envelopes.
- Generate QR codes containing secured message data.
- Scan message QR codes on the receiving device.
- Authenticate, validate and decrypt messages before displaying them.

### 4. Message Security and Validation

Incoming messages are subjected to security checks before being accepted.

These include:
- Sender authentication.
- Digital signature verification.
- Recipient validation.
- Replay detection.
- Message structure and envelope validation.

Messages that fail validation are rejected rather than displayed as trusted messages.

### 5. Local Message History
- Store sent and received messages locally.
- View message contents, timestamps and priorities.
- Restore stored messages when reopening the application.
- Delete messages from local history.

### 6. Camera-Based QR Scanning
- Use the device camera to scan identity and message QR codes.
- Start and stop scanning through the application.
- Handle camera permissions and scanning errors.

---

## How GhostSignal Works

The application follows a QR-based communication workflow:

1. **Identity Creation:** Both users create their own local cryptographic identities.
2. **Contact Exchange:** One user displays their identity QR code, and the other scans it.
3. **Contact Verification:** Users compare fingerprints and explicitly confirm the identity of the other person.
4. **Message Composition:** The sender selects a contact and writes a message.
5. **Encryption and Signing:** The message is encrypted and digitally signed.
6. **QR Generation:** The secured message envelope is converted into a QR code.
7. **Message Transfer:** The receiving device scans the QR code.
8. **Message Validation:** The application verifies the message before allowing its contents to be displayed.
9. **Local Storage:** Accepted messages are saved in the receiving device's local message history.

---

## Technology Stack

| Component | Technology |
|---|---|
| Frontend | React |
| Programming Language | TypeScript |
| Build Tool | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| QR Code Generation | qrcode |
| QR Code Scanning | @zxing/browser |
| Local Database | IndexedDB |
| IndexedDB Wrapper | idb |
| Automated Testing | Vitest |
| Test Database | fake-indexeddb |
| Code Quality | ESLint |
| Development Assistant | Kiro IDE |
| Version Control | Git and GitHub |

---

## Project Architecture

GhostSignal follows a modular, service-oriented architecture. The user interface is separated from cryptographic operations, messaging logic and local data storage.

```text
ghostsignal/
│
├── .kiro/
│   └── steering/
│       ├── design.md
│       ├── frontend-boundaries.md
│       ├── product.md
│       └── tech.md
│
├── docs/
│
├── public/
│
├── scripts/
│
├── src/
│   ├── components/      # Reusable UI components
│   ├── pages/           # Application pages
│   ├── context/         # Application state management
│   ├── hooks/           # Reusable React hooks
│   ├── services/        # Application service layer
│   ├── crypto/          # Cryptographic operations
│   ├── messaging/       # Message creation and validation
│   ├── pairing/         # Contact pairing functionality
│   ├── qr/              # QR generation and scanning
│   ├── storage/         # IndexedDB operations
│   ├── types/           # TypeScript definitions
│   └── utils/           # Utility functions
│
├── tests/               # Automated tests
│
├── .gitignore
├── LICENSE
├── README.md
├── package.json
├── package-lock.json
├── tsconfig.json
└── vite.config.ts
```

The service layer acts as the bridge between the frontend and the underlying application logic. This keeps cryptographic operations and storage responsibilities separate from UI components.

---

## Getting Started

### Prerequisites

Before running GhostSignal locally, ensure that you have:

- Node.js installed.
- npm installed.
- Git installed.
- A modern browser.
- Camera access for QR scanning functionality.

### 1. Clone the repository

```bash
git clone https://github.com/kaanya3006/ghostsignal.git
cd ghostsignal
```

### 2. Install dependencies

```bash
npm install
```

Alternatively, use the committed lockfile for a clean dependency installation:

```bash
npm ci
```

### 3. Start the development server

```bash
npm run dev
```

Open the local development URL displayed in your terminal. Vite typically uses:

```text
http://localhost:5173
```

### 4. Build the application

```bash
npm run build
```

### 5. Run automated tests

```bash
npm test
```

### 6. Run TypeScript type checking

```bash
npm run typecheck
```

### 7. Run linting

```bash
npm run lint
```

---

## Testing the Application

The following instructions describe how to explore the main application workflows.

### Identity and Contact Exchange

1. Open GhostSignal on two separate devices or browser environments.
2. Create an identity on each device.
3. Open the identity QR section on the first device.
4. Scan that QR code using the second device.
5. Import the contact.
6. Compare the displayed fingerprints.
7. Manually confirm the contact's fingerprint.

### Sending and Receiving Messages

1. Open the messaging section.
2. Select a verified contact.
3. Compose a message and select its priority.
4. Generate the message QR code.
5. On the receiving device, open the message scanning screen.
6. Allow camera access when requested.
7. Scan the sender's message QR code.
8. Check whether the message is accepted and appears in the message history.

### Local Data Persistence

1. Create an identity.
2. Add a contact.
3. Exchange messages.
4. Refresh the application.
5. Check whether the locally stored information is restored.

### Testing Requirements

For two-device testing, use two separate devices or browser environments.

Each browser origin maintains its own IndexedDB storage. An identity created on localhost will not automatically appear on the deployed application.

Camera scanning requires browser permission and a secure context. HTTPS deployments and localhost are supported secure contexts in modern browsers.

---

## Security and Privacy

Security is a central consideration in GhostSignal's design.

The application incorporates:

- Local cryptographic identity management.
- Public identity fingerprints.
- Explicit contact verification.
- Encryption of outgoing messages.
- Digital signatures.
- Incoming message authentication and validation.
- Recipient checks.
- Replay protection.
- Local storage of application data.

Private keys are handled by the cryptographic and storage layers rather than being exposed directly to presentation components.

Incoming message contents are not displayed as trusted messages until the relevant validation and decryption operations succeed.

---

## Development with Kiro

Kiro IDE was used during the development of GhostSignal to assist with implementation, architecture, integration and debugging.

The project includes Kiro steering documents in the `.kiro/steering/` directory.

These documents provide persistent project context and development guidance:

- **product.md:** Defines the product direction and project requirements.
- **tech.md:** Describes technical conventions and technology choices.
- **design.md:** Provides interface and design guidance.
- **frontend-boundaries.md:** Defines frontend architectural boundaries and responsibilities.

Kiro assisted with the development and integration of application components, service-layer workflows, debugging and testing.

The project uses steering documents to maintain consistency and help guide implementation decisions across different parts of the application.

---

## Testing Status

The latest recorded automated test results before the most recent QR scanner lifecycle correction were:

- TypeScript type checking: Passed.
- Automated tests: 112 tests passed across 16 test files.
- Production build: Successful.

These results reflect the previous tested implementation. The latest changes should be tested again before considering the project fully validated.

---

## Current Limitations

- Message transfer through QR codes requires both devices to be able to display and scan QR codes.
- Camera scanning depends on browser permissions and device compatibility.
- Local application data is specific to the browser and device.
- The cryptographic messaging layer currently represents priority as normal or urgent.
- The project is a prototype exploring secure emergency communication and is not a replacement for established emergency communication infrastructure.

---

## Contributors

- **Kaanya Sharma** — Frontend development, application integration and project development.
- **[Friend's Full Name]** — Cryptographic backend and messaging implementation.

---

## License

This project is licensed under the MIT License.

See the [LICENSE](LICENSE) file for details.

---

**GhostSignal — Private communication, one QR code at a time.**
