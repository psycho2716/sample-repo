# AssessAI Pro

**AI Assessment Blueprint Generator** - An intelligent platform for generating comprehensive Table of Specifications (TOS) and exam questions from your source materials.

## 🚀 Features

### Core Functionality

-   **Table of Specifications Generation**: Create detailed TOS with topic breakdowns and cognitive level distributions
-   **AI-Powered Exam Questions**: Generate comprehensive exam questions with multiple-choice answers
-   **Source Material Integration**: Upload PDF files to enhance question generation
-   **Cognitive Level Mapping**: Support for all six Bloom's Taxonomy levels (Remembering, Understanding, Applying, Analyzing, Evaluating, Creating)
-   **Dynamic Topic Management**: Add/remove topics with percentage-based distribution
-   **Real-time Validation**: Ensure percentages sum to 100% before generation

### User Experience

-   **Responsive Design**: Works seamlessly on desktop and mobile devices
-   **Professional UI**: Clean, modern interface with smooth transitions
-   **Interactive Workflow**: Step-by-step guided process
-   **Progress Tracking**: Visual feedback during AI generation
-   **Error Handling**: Comprehensive error messages and validation

## 🛠️ Tech Stack

-   **Framework**: Next.js 15.5.4 with App Router
-   **Language**: TypeScript
-   **Styling**: Tailwind CSS 4.0
-   **AI Integration**: Google Gemini AI (@google/genai)
-   **Build Tool**: Turbopack
-   **Deployment**: Vercel-ready

## 📁 Project Structure

```
├── app/
│   ├── api/generate/          # AI generation API endpoint
│   ├── globals.css           # Global styles and CSS variables
│   ├── layout.tsx            # Root layout component
│   └── page.tsx              # Main application page
├── components/
│   ├── QuestionsDisplay.tsx  # Exam questions display component
│   └── TOSDisplay.tsx        # Table of Specifications display
├── types/
│   ├── app.ts               # Application-specific types
│   ├── components.ts        # Component prop interfaces
│   ├── core.ts              # Core domain types
│   └── index.ts             # Type exports
├── lib/
│   └── utils.ts             # Utility functions
├── constants.ts             # Application constants
└── public/
    └── images/              # Static assets
```

## 🚀 Getting Started

### Prerequisites

-   Node.js 18+
-   npm, yarn, pnpm, or bun

### Installation

1. **Clone the repository**

    ```bash
    git clone <repository-url>
    cd tos-exam-generator2
    ```

2. **Install dependencies**

    ```bash
    npm install
    # or
    yarn install
    # or
    pnpm install
    ```

3. **Set up environment variables**
   Create a `.env.local` file in the root directory:

    ```env
    GOOGLE_GENAI_API_KEY=your_gemini_api_key_here
    NEXT_PUBLIC_APP_NAME=AssessAI Pro
    NEXT_PUBLIC_APP_DESCRIPTION=AI Assessment Blueprint Generator
    
    # Generation points configuration (optional)
    # Default: 6 generations per hour (1820 points per generation = 10920 total points)
    AI_GENERATION_POINTS_PER_REQUEST=1820
    AI_GENERATION_TOTAL_POINTS=10920
    AI_RATE_LIMIT_WINDOW_MINUTES=60
    ```

4. **Run the development server**

    ```bash
    npm run dev
    # or
    yarn dev
    # or
    pnpm dev
    ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📖 How to Use

### 1. General Information

-   Enter the subject title (e.g., "IT205: Cloud Computing")
-   Specify the total number of exam items

### 2. Source Materials (Optional)

-   Upload PDF files that contain relevant course material
-   Drag and drop or click to upload multiple files

### 3. Topic Breakdown

-   Add topics relevant to your subject
-   Assign percentage distribution for each topic
-   Ensure total equals 100%

### 4. Cognitive Levels

-   Set percentage distribution for each cognitive level:
    -   **Remembering** (20% default)
    -   **Understanding** (10% default)
    -   **Applying** (10% default)
    -   **Analyzing** (25% default)
    -   **Evaluating** (25% default)
    -   **Creating** (10% default)
-   Ensure total equals 100%

### 5. Generate Content

-   Click "Generate Table of Specifications" to create your TOS
-   Review the generated blueprint
-   Click "Generate Exam Questions" to create exam questions with answers

## 🔧 Available Scripts

-   `npm run dev` - Start development server with Turbopack
-   `npm run build` - Build for production with Turbopack
-   `npm run start` - Start production server
-   `npm run lint` - Run ESLint

## 🌐 API Endpoints

### POST `/api/generate`

Generates TOS or exam questions using Google Gemini AI.

**Request Body:**

```json
{
  "type": "tos" | "questions",
  "subjectTitle": "string",
  "totalItems": "number",
  "topics": [
    {
      "id": "number",
      "name": "string",
      "percentage": "number"
    }
  ],
  "cognitiveLevels": [
    {
      "name": "string",
      "percentage": "number"
    }
  ],
  "files": [
    {
      "base64Data": "string",
      "mimeType": "string"
    }
  ],
  "tos": "string" // Required for questions generation
}
```

**Response:**

```json
{
    "text": "Generated content as string"
}
```

## 🎨 UI Components

### TOSDisplay

-   Displays generated Table of Specifications
-   Supports markdown formatting
-   Shows loading states and empty states

### QuestionsDisplay

-   Renders exam questions with proper formatting
-   Handles multiple-choice questions with answers
-   Supports topic and cognitive level grouping

## 🎯 Generation Points System

The application uses a **generation points system** to manage AI API usage. Users can see their available generation points in real-time through a visual indicator in the UI header.

### How It Works

- **Default Configuration**: Users start with **10,920 points** (equivalent to 6 generations)
- **Points per Generation**: Each AI generation costs **1,820 points**
- **Reset Window**: Points reset to full after **1 hour** (configurable)
- **Shared Across Features**: Points are shared across all AI features:
  - Table of Specifications generation
  - Exam questions generation
  - Quiz generation
  - Activity generation
  - Presentation generation

### Visual Indicator

Users can see their generation points displayed in the feature page header, showing:
- **Current points** and total points available
- **Available generations** (calculated from remaining points)
- **Progress bar** with color coding (green/yellow/red)
- **Reset timer** showing when points will refresh

### Configuring Generation Points

You can customize the generation points system via environment variables in `.env.local`:

```env
# Points required per generation (default: 1820)
AI_GENERATION_POINTS_PER_REQUEST=1820

# Total points available per time window (default: 10920 = 6 generations × 1820 points)
AI_GENERATION_TOTAL_POINTS=10920

# Time window duration in minutes (default: 60 minutes = 1 hour)
AI_RATE_LIMIT_WINDOW_MINUTES=60

# Alternative: Set duration in milliseconds
# AI_RATE_LIMIT_WINDOW_MS=3600000
```

**How It Works:**
- The system checks if `remaining_points >= AI_GENERATION_POINTS_PER_REQUEST` to allow a generation
- Available generations are calculated dynamically: `Math.floor(remaining_points / POINTS_PER_GENERATION)`
- Points are deducted atomically when a generation is requested
- Points reset to `AI_GENERATION_TOTAL_POINTS` after the window expires

**Examples:**
- Default (6 generations): `AI_GENERATION_POINTS_PER_REQUEST=1820` and `AI_GENERATION_TOTAL_POINTS=10920` (10920 ÷ 1820 = 6)
- More generations (10): `AI_GENERATION_TOTAL_POINTS=18200` (18200 ÷ 1820 = 10)
- Higher point cost: `AI_GENERATION_POINTS_PER_REQUEST=3000` and `AI_GENERATION_TOTAL_POINTS=18000` (18000 ÷ 3000 = 6)
- Lower point cost: `AI_GENERATION_POINTS_PER_REQUEST=1000` and `AI_GENERATION_TOTAL_POINTS=6000` (6000 ÷ 1000 = 6)
- 8-hour reset window: `AI_RATE_LIMIT_WINDOW_MINUTES=480`

**Calculation**: Available generations = `Math.floor(AI_GENERATION_TOTAL_POINTS / AI_GENERATION_POINTS_PER_REQUEST)`

**Note:** If both `AI_RATE_LIMIT_WINDOW_MINUTES` and `AI_RATE_LIMIT_WINDOW_MS` are set, `AI_RATE_LIMIT_WINDOW_MINUTES` takes priority.

### Error Handling

When users don't have enough points for a generation, the API returns a `429 Insufficient Points` error with:
- Clear error message showing required vs available points
- `Retry-After` header indicating when points will reset
- Generation points headers (`X-Generation-Points-Remaining`, `X-Generation-Points-Required`, etc.)

## 🔒 Environment Variables

| Variable                      | Description                                              | Required | Default |
| ----------------------------- | -------------------------------------------------------- | -------- | ------- |
| `GOOGLE_GENAI_API_KEY`        | Google Gemini AI API key                                 | Yes      | -       |
| `NEXT_PUBLIC_APP_NAME`        | Application name                                         | No       | -       |
| `NEXT_PUBLIC_APP_DESCRIPTION` | Application description                                  | No       | -       |
| `AI_GENERATION_POINTS_PER_REQUEST` | Points cost per generation                        | No       | `1820`  |
| `AI_GENERATION_TOTAL_POINTS` | Total points available per time window      | No       | `10920` (6 generations × 1820) |
| `AI_RATE_LIMIT_WINDOW_MINUTES`| Points reset window in minutes (recommended)             | No       | `60` (1 hour) |
| `AI_RATE_LIMIT_WINDOW_MS`     | Points reset window in milliseconds (alternative)        | No       | `3600000` (1 hour) |

## 🚀 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Connect your repository to Vercel
3. Add environment variables in Vercel dashboard
4. Deploy automatically

### Other Platforms

The app can be deployed to any platform that supports Next.js:

-   Netlify
-   Railway
-   DigitalOcean App Platform
-   AWS Amplify

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📝 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

-   Built with [Next.js](https://nextjs.org/)
-   Styled with [Tailwind CSS](https://tailwindcss.com/)
-   Powered by [Google Gemini AI](https://ai.google.dev/)
-   Icons from [Lucide](https://lucide.dev/)

## 📞 Support

For support, email support@assessai-pro.com or create an issue in the repository.

---

**AssessAI Pro** - Empowering educators with AI-driven assessment tools.
