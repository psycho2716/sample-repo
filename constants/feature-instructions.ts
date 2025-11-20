import type { FeatureInstructions } from "@/components/layout/FeatureHelpButton";

// Note: For YouTube videos, use the embed URL format:
// https://www.youtube.com/embed/VIDEO_ID
// For other video platforms, use their embed URL format

export const TOS_GENERATOR_INSTRUCTIONS: FeatureInstructions = {
    title: "How to Use TOS & Exam Generator",
    videoUrl: "https://www.youtube.com/embed/ceI3vAp9BnM", // YouTube embed URL format required for iframes
    videoTitle: "Complete Guide to TOS & Exam Generator", // Optional: Custom video title
    steps: [
        "Enter the Subject Title (e.g., IT205: Cloud Computing) and the Total Exam Items (e.g., 60) in the General Information section.",
        "Optionally upload PDF source materials. These files will help the AI generate more accurate content based on your course materials.",
        "Add topics in the Topic Breakdown section. For each topic, enter a name and percentage. The total must equal 100%. Topics can be auto-populated from uploaded file names.",
        "Set cognitive level percentages in the Cognitive Levels section. The total must equal 100%. These represent the distribution of question types (Remembering, Understanding, Applying, etc.).",
        "Click 'Generate Blueprint' to create your Table of Specifications. The AI will generate a comprehensive blueprint based on your inputs.",
        "Review the generated blueprint in the output section. You can switch between the 'Generated Blueprint' and 'Exam Questions' tabs.",
        "Once satisfied with the blueprint, click 'Generate Questions' to create exam questions based on the blueprint.",
        "Copy or download the generated content for use in your exams."
    ]
};

export const QUIZ_GENERATOR_INSTRUCTIONS: FeatureInstructions = {
    title: "How to Use Quiz Generator",
    // videoUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID", // Uncomment and add your video URL
    // videoTitle: "Quiz Generator Tutorial", // Optional: Custom video title
    steps: [
        "Set the number of questions you want in your quiz using the 'Number of Questions' field.",
        "Select the difficulty level: Easy, Medium, or Hard. This determines the complexity of the generated questions.",
        "Optionally check 'Include one open-ended question' if you want an open-ended question added to your quiz.",
        "Upload one or more presentation PDF files in the Source Materials section. These files will be used as the basis for generating quiz questions.",
        "Wait for all files to finish uploading. You'll see a success indicator when each file is ready.",
        "Click 'Generate Quiz' to create your quiz. The AI will analyze your presentation files and generate questions based on the content.",
        "Review the generated quiz in the output section. Each question includes multiple choice options and the correct answer.",
        "If you included an open-ended question, it will appear at the bottom with a recommended answer.",
        "Copy the quiz content for use in your classroom or learning management system."
    ]
};

export const ACTIVITY_GENERATOR_INSTRUCTIONS: FeatureInstructions = {
    title: "How to Use Activity Generator",
    // videoUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID", // Uncomment and add your video URL
    // videoTitle: "Activity Generator Walkthrough", // Optional: Custom video title
    steps: [
        "Upload a presentation or syllabus PDF file in the Source Materials section. This file will serve as the basis for generating the classroom activity.",
        "Wait for the file to finish uploading. You'll see a success indicator when the file is ready.",
        "Click 'Generate Activity' to create a hands-on classroom activity. The AI will analyze your document and design an activity based on its core concepts.",
        "Review the generated activity in the output section. The activity includes:",
        "  • Title and description of the activity",
        "  • Required materials list",
        "  • Step-by-step instructions for students",
        "Use the generated activity in your classroom. The activity is designed to be hands-on and engaging for students.",
        "If needed, click 'Start Over' to generate a new activity with different source materials."
    ]
};

export const PRESENTATION_GENERATOR_INSTRUCTIONS: FeatureInstructions = {
    title: "How to Use Presentation Generator",
    // videoUrl: "https://www.youtube.com/embed/YOUR_VIDEO_ID", // Uncomment and add your video URL
    // videoTitle: "Presentation Generator Guide", // Optional: Custom video title
    steps: [
        "Enter the Starting Week Number in the Presentation Settings section. The generator will look up this week (or week range) in your syllabus.",
        "Optionally check 'Include a supplemental YouTube video slide' if you want video recommendations added to your presentation.",
        "Upload your course syllabus PDF file in the Source Materials section. This file should contain the course schedule and weekly topics.",
        "Wait for the file to finish uploading. You'll see a success indicator when the file is ready.",
        "Click 'Generate Presentations' to create one or more presentations based on the specified week(s) in your syllabus.",
        "Review the generated presentations in the output section. Each presentation includes:",
        "  • Multiple slides with titles and content",
        "  • Speaker notes for each slide",
        "  • Optional video links (if enabled)",
        "Use the generated presentations for your classes. You can copy the content into your preferred presentation software.",
        "If needed, click 'Start Over' to generate presentations for a different week or with different settings."
    ]
};
