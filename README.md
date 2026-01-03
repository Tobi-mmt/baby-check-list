# Baby Checklist

A modern, interactive web application to help parents manage all important tasks and appointments after their baby's birth. Built with Next.js and TypeScript, featuring a beautiful UI with shadcn/ui components.

## Features

- 📅 **Birth Date Input**: Enter your baby's birth date (or expected birth date) to calculate all task deadlines
- ✅ **Interactive Checklist**: Track completion of tasks with checkboxes
- 🎯 **Smart Sorting**: Tasks are automatically sorted by due date and priority
- 🏷️ **Categorization**: Tasks are organized by categories (Before Birth, Birth, At Home, First 2 Months, First 6 Months)
- ⚠️ **Priority Levels**: Visual indicators for high, medium, and low priority tasks
- 📆 **Due Date Calculation**: Automatic calculation of due dates based on weeks/days before or after birth
- 🔗 **Direct Links**: Quick access to online forms and relevant websites
- 📥 **Calendar Export**: Export all tasks as an `.ics` file to import into Google Calendar, Apple Calendar, Outlook, etc.
- 📱 **Responsive Design**: Works seamlessly on desktop, tablet, and mobile devices
- 🌙 **Dark Mode Support**: Automatic dark mode based on system preferences

## Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS v4
- **UI Components**: [shadcn/ui](https://ui.shadcn.com/)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Build Tool**: Turbopack

## Getting Started

### Prerequisites

- Node.js 18+ and npm (or yarn, pnpm, bun)

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd baby-check-list
```

2. Install dependencies:
```bash
npm install
```

3. Run the development server:
```bash
npm run dev
```

4. Open [http://localhost:3000](http://localhost:3000) in your browser

### Build for Production

```bash
npm run build
npm start
```

## Project Structure

```
src/
├── app/                    # Next.js app directory
│   ├── layout.tsx         # Root layout
│   ├── page.tsx           # Main page
│   └── globals.css        # Global styles
├── components/            # React components
│   ├── BirthDateInput.tsx # Birth date input component
│   ├── ChecklistItem.tsx  # Individual checklist item
│   ├── ChecklistList.tsx  # Checklist list container
│   └── ui/                # shadcn/ui components
├── data/                  # Data files
│   └── checklist.json     # Checklist items (easily customizable)
├── lib/                   # Utility functions
│   ├── calendar.ts        # iCalendar export functionality
│   └── utils.ts           # General utilities
└── types/                 # TypeScript type definitions
    └── checklist.ts       # Checklist item interface
```

## Customizing Checklist Items

All checklist items are stored in `src/data/checklist.json` and can be easily modified or extended.

### Checklist Item Structure

```json
{
  "id": "unique-id",
  "title": "Task Title",
  "description": "Detailed description of the task",
  "weeksBeforeBirth": 6,        // Optional: weeks before birth
  "daysAfterBirth": 3,          // Optional: days after birth
  "weeksAfterBirth": 4,         // Optional: weeks after birth
  "requiresDocument": "Document name",  // Optional: required documents
  "link": "https://example.com", // Optional: link to form/website
  "linkText": "Button Text",     // Optional: custom link button text
  "category": "Category Name",
  "priority": "high"             // "high" | "medium" | "low"
}
```

### Time Calculation Priority

1. `weeksBeforeBirth` - Calculates date by subtracting weeks from birth date
2. `daysAfterBirth` - Calculates date by adding days to birth date
3. `weeksAfterBirth` - Calculates date by adding weeks to birth date

### Adding New Items

Simply add a new object to the `checklist.json` array with a unique `id` and the required fields.

## Usage

1. **Enter Birth Date**: Input your baby's birth date (or expected birth date) at the top of the page
2. **View Checklist**: All tasks will appear sorted by due date and priority
3. **Mark Complete**: Click the checkbox next to completed tasks
4. **Access Links**: Click the button with the external link icon to open online forms
5. **Export to Calendar**: Click "In Kalender exportieren" to download an `.ics` file with all tasks
6. **Track Progress**: See your completion progress at the top of the checklist

## Features in Detail

### Calendar Export

The calendar export feature generates a standard iCalendar (`.ics`) file that can be imported into:
- Google Calendar
- Apple Calendar
- Microsoft Outlook
- Any calendar application that supports `.ics` format

Each task becomes a calendar event with:
- Calculated due date
- Task description
- Required documents
- Category and priority information

### Visual Indicators

- **Red border**: Overdue tasks
- **Color-coded badges**: Priority levels (red=high, yellow=medium, blue=low)
- **Category badges**: Task categories
- **Strikethrough**: Completed tasks

## Development

### Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint

### Adding New Components

This project uses shadcn/ui components. To add new components:

```bash
npx shadcn@latest add [component-name]
```

## Deployment

The easiest way to deploy is using [Vercel](https://vercel.com):

1. Push your code to GitHub
2. Import your repository in Vercel
3. Deploy with one click

The app will automatically build and deploy on every push to your main branch.

## License

This project is private and for personal use.

## Contributing

This is a private project, but feel free to fork and customize for your own needs!
