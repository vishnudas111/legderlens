# LedgerLens

<div align="center">
  <img src="https://storage.googleapis.com/gemini-studio-images/project-logos/b8e47132-736b-4c89-8041-921434313f83.svg" alt="LedgerLens Logo" width="150">
</div>

**LedgerLens is a powerful, AI-driven web application that instantly extracts and categorizes financial transactions from your bank statements.** Simply upload your statements in PDF or image format, and LedgerLens will do the rest, providing you with a clean, organized, and downloadable summary of your financial activity.

## Features

-   **AI-Powered Extraction:** Utilizes Google's Gemini Pro to accurately extract transaction data.
-   **Multiple File Upload:** Supports uploading multiple bank statements at once.
-   **Broad File Compatibility:** Works with both PDF and common image formats (PNG, JPG).
-   **Intelligent Categorization:** Automatically categorizes transactions into meaningful groups (e.g., 'Groceries', 'Salary', 'Bills').
-   **Financial Summary:** Provides a quick overview of total income, expenses, and transaction count.
-   **Data Export:** Allows you to copy the extracted data in CSV format for use in spreadsheets or other financial software.
-   **User-Friendly Interface:** Simple, intuitive drag-and-drop interface for uploading files.
-   **Dark Mode:** A sleek, modern interface with dark mode support.

## How It Works

LedgerLens streamlines the process of digitizing your bank statements through a simple workflow:

1.  **Upload:** You upload one or more bank statement files (PDFs or images) through the web interface.
2.  **Conversion:** The application converts each file into a Base64-encoded string.
3.  **AI Processing:** The Base64 data is sent to the Google Gemini API with a sophisticated prompt instructing it to act as a financial expert.
4.  **Data Extraction:** The AI model scans the document, extracts key details for each transaction (Date, Description, Amount, Category), and formats it into a structured JSON output.
5.  **Display:** The front-end receives the structured data, calculates a summary, and displays the transactions in a clear, easy-to-read table.

## Technologies Used

-   **Frontend:** React, Vite, TypeScript, Tailwind CSS
-   **AI & Machine Learning:** Google Gemini Pro
-   **Deployment:** Can be deployed to any modern web hosting provider that supports Node.js.

## Getting Started

To run LedgerLens locally, you will need to have Node.js and a package manager (like npm or yarn) installed.

### Prerequisites

-   Node.js (v18 or higher recommended)
-   npm, yarn, or pnpm
-   A Google Gemini API Key. You can obtain one from [Google AI Studio](https://ai.studio.google.com/app/apikey).

### Installation & Setup

1.  **Clone the repository:**
    ```bash
    git clone https://github.com/your-username/ledgerlens.git
    cd ledgerlens
    ```

2.  **Install dependencies:**
    ```bash
    npm install
    ```

3.  **Set up environment variables:**
    Create a file named `.env` in the root of your project and add your Google Gemini API key:
    ```
    GEMINI_API_KEY="YOUR_API_KEY_HERE"
    ```
    *Note: The app uses Vite, which exposes this variable to the client-side code. This is suitable for local development and demonstration purposes. For a production application, you should proxy API requests through a secure backend to protect your API key.*

4.  **Run the development server:**
    ```bash
    npm run dev
    ```
    The application will be available at `http://localhost:3000`.

## Usage

1.  **Open the application** in your browser.
2.  **Drag and drop** your bank statement files (PDF or images) onto the upload area, or click to select them.
3.  Click the **"Extract"** button.
4.  The application will process the files and display the extracted transactions and a summary.
5.  You can **copy the transaction data** to your clipboard in CSV format using the "Copy CSV" button.

## Disclaimer

-   LedgerLens is a tool for personal and informational purposes.
-   The accuracy of the extracted data depends on the quality of the uploaded documents and the performance of the AI model. Always verify the extracted information.
-   For production use, it is highly recommended to implement a backend service to manage API keys securely, rather than exposing them on the client side.

---

*This README was generated with the assistance of an AI tool.*