"use client";

import { FormEvent, useMemo, useState } from "react";
import {
  createStudyPlan,
  generateAssistantResponse,
  generateDailyCoach,
  generateQuiz,
  type AssistantPayload,
  type QuizQuestion,
  type StudyPlan,
} from "@/lib/ai";

type ChatRole = "assistant" | "user";

type ChatEntry = {
  id: string;
  role: ChatRole;
  content: string;
  data?: AssistantPayload;
};

type ConfidenceLevel = "beginner" | "intermediate" | "advanced";

const SUBJECT_OPTIONS = [
  "Mathematics",
  "Science",
  "History",
  "Literature",
  "Computer Science",
];

const CLUB_IDEAS = [
  {
    name: "STEM Squad",
    description:
      "Weekly build challenges mixing physics, coding, and engineering design thinking.",
  },
  {
    name: "History Detectives",
    description:
      "Document-based investigations that turn primary sources into interactive exhibits.",
  },
  {
    name: "Lit Lounge",
    description:
      "Book club meets creative writing — remix classic texts with modern perspectives.",
  },
  {
    name: "Creators Lab",
    description:
      "Short-form video storytelling, podcast editing, and visual design workshops.",
  },
];

const UPCOMING_EVENTS = [
  {
    title: "Peer Study Jam",
    date: "Wednesday · 3:30 PM",
    location: "Library innovation booth",
  },
  {
    title: "Design Thinking Sprint",
    date: "Friday · 4:00 PM",
    location: "Makerspace Studio",
  },
  {
    title: "Academic Coaching Drop-In",
    date: "Daily · Lunch",
    location: "Success Center Lab",
  },
];

const QUICK_ACTIONS = [
  "Build my study plan",
  "Quiz me on tough topics",
  "Explain this concept simply",
  "Help me teach a friend",
];

function createId() {
  if (typeof crypto !== "undefined" && crypto.randomUUID) {
    return crypto.randomUUID();
  }
  return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export default function Home() {
  const [messages, setMessages] = useState<ChatEntry[]>([
    {
      id: createId(),
      role: "assistant",
      content:
        "Hi! I'm your Campus Companion AI. Ask me anything about classes, projects, or planning — I'm ready when you are.",
    },
  ]);
  const [prompt, setPrompt] = useState("");
  const [isThinking, setIsThinking] = useState(false);

  const [studySubject, setStudySubject] = useState(SUBJECT_OPTIONS[0]);
  const [studyGoal, setStudyGoal] = useState("Ace the upcoming assessment");
  const [studyWeeks, setStudyWeeks] = useState(6);
  const [studyHours, setStudyHours] = useState(8);
  const [studyFocus, setStudyFocus] = useState("Core concepts, practice problems");
  const [studyConfidence, setStudyConfidence] =
    useState<ConfidenceLevel>("intermediate");
  const [studyPlan, setStudyPlan] = useState<StudyPlan | null>(null);

  const [quizSubject, setQuizSubject] = useState(SUBJECT_OPTIONS[0]);
  const [quizCount, setQuizCount] = useState(3);
  const [quiz, setQuiz] = useState<QuizQuestion[]>([]);

  const [coachSubject, setCoachSubject] = useState(SUBJECT_OPTIONS[0]);

  const coach = useMemo(() => generateDailyCoach(coachSubject), [coachSubject]);

  const handlePromptSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!prompt.trim() || isThinking) {
      return;
    }

    const userEntry: ChatEntry = {
      id: createId(),
      role: "user",
      content: prompt.trim(),
    };

    setMessages((current) => [...current, userEntry]);
    setPrompt("");
    setIsThinking(true);

    try {
      const response = await generateAssistantResponse(userEntry.content);
      const assistantEntry: ChatEntry = {
        id: createId(),
        role: "assistant",
        content: response.headline,
        data: response,
      };

      setMessages((current) => [...current, assistantEntry]);
    } finally {
      setIsThinking(false);
    }
  };

  const handleStudyPlanSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const focusAreas = studyFocus
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);

    const plan = createStudyPlan({
      subject: studySubject,
      goal: studyGoal,
      weeks: Number.isFinite(studyWeeks) ? studyWeeks : 6,
      hoursPerWeek: Number.isFinite(studyHours) ? studyHours : 8,
      focusAreas: focusAreas.length ? focusAreas : ["Priority topics"],
      confidence: studyConfidence,
    });

    setStudyPlan(plan);
  };

  const handleQuizSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const questions = generateQuiz(quizSubject, quizCount);
    setQuiz(questions);
  };

  return (
    <div className="min-h-screen bg-slate-950 pb-24 text-slate-100">
      <div className="relative mx-auto flex w-full max-w-6xl flex-col gap-10 px-6 pt-14 sm:px-10">
        <div className="absolute inset-0 -z-10 h-[120%] w-[120%] -translate-x-10 bg-[radial-gradient(circle_at_top,_rgba(102,126,234,0.15),_transparent_55%)]" />

        <header className="flex flex-col gap-6">
          <span className="w-fit rounded-full border border-slate-700 bg-slate-900/80 px-4 py-1 text-sm uppercase tracking-wide text-slate-300">
            Campus Companion AI
          </span>
          <h1 className="text-4xl font-semibold leading-tight md:text-5xl">
            Build confidence, map your study plan, and practice smarter with an
            AI mentor built for your school.
          </h1>
          <p className="max-w-2xl text-lg text-slate-300">
            Ask follow-up questions, generate weekly plans, and turn class notes
            into actions. Your AI teammate keeps projects, revision, and
            wellbeing aligned.
          </p>
          <div className="flex flex-wrap gap-3">
            {QUICK_ACTIONS.map((action) => (
              <button
                key={action}
                type="button"
                onClick={() => setPrompt(action)}
                className="rounded-full border border-slate-800 bg-slate-900 px-4 py-2 text-sm text-slate-200 transition hover:-translate-y-0.5 hover:bg-slate-800 hover:text-slate-100"
              >
                {action}
              </button>
            ))}
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[2fr_1fr]">
          <div className="flex h-full flex-col gap-5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/50">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-sm uppercase tracking-wide text-indigo-300/80">
                  Ask anything
                </p>
                <h2 className="text-2xl font-semibold">Mentor Chat</h2>
              </div>
              <span className="rounded-full border border-slate-700 bg-slate-900 px-3 py-1 text-xs text-slate-300">
                Always-on co-teacher
              </span>
            </div>

            <div className="flex-1 space-y-4 overflow-hidden rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <div className="flex h-[320px] flex-col gap-4 overflow-y-auto pr-2">
                {messages.map((message) => (
                  <div
                    key={message.id}
                    className={`flex ${
                      message.role === "assistant"
                        ? "justify-start"
                        : "justify-end"
                    }`}
                  >
                    <div
                      className={`max-w-full rounded-2xl border border-slate-800/70 px-4 py-3 text-sm leading-relaxed md:max-w-3xl ${
                        message.role === "assistant"
                          ? "bg-slate-900 text-slate-100"
                          : "bg-indigo-600 text-indigo-50"
                      }`}
                    >
                      <p className="font-medium">{message.content}</p>
                      {message.data && (
                        <div className="mt-3 space-y-3">
                          {message.data.explanation.map((paragraph, index) => (
                            <p key={`ex-${message.id}-${index}`}>{paragraph}</p>
                          ))}
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-200/80">
                              Key Ideas
                            </p>
                            <ul className="mt-2 space-y-1">
                              {message.data.keyPoints.map((point) => (
                                <li key={point} className="flex gap-2">
                                  <span>•</span>
                                  <span>{point}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-200/80">
                              Try This Next
                            </p>
                            <ul className="mt-2 space-y-1">
                              {message.data.actionSteps.map((step) => (
                                <li key={step} className="flex gap-2">
                                  <span>→</span>
                                  <span>{step}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-200/80">
                              Follow-Up Questions
                            </p>
                            <ul className="mt-2 space-y-1">
                              {message.data.followUpQuestions.map((question) => (
                                <li key={question} className="flex gap-2">
                                  <span>?</span>
                                  <span>{question}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                          <div>
                            <p className="text-xs font-semibold uppercase tracking-wide text-slate-200/80">
                              Resources
                            </p>
                            <ul className="mt-2 space-y-2">
                              {message.data.recommendedResources.map((resource) => (
                                <li key={resource.url}>
                                  <p className="font-medium">{resource.title}</p>
                                  <p className="text-xs text-slate-200/80">
                                    {resource.description}
                                  </p>
                                  <a
                                    className="text-xs text-indigo-200 underline"
                                    href={resource.url}
                                    target="_blank"
                                    rel="noreferrer"
                                  >
                                    Visit resource
                                  </a>
                                </li>
                              ))}
                            </ul>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
                {isThinking && (
                  <div className="flex justify-start">
                    <div className="rounded-2xl border border-slate-800/70 bg-slate-900 px-4 py-2 text-sm text-slate-300">
                      Thinking through your question…
                    </div>
                  </div>
                )}
              </div>
            </div>

            <form
              onSubmit={handlePromptSubmit}
              className="flex flex-col gap-3 md:flex-row"
            >
              <input
                value={prompt}
                onChange={(event) => setPrompt(event.target.value)}
                placeholder="Ask about homework, projects, revision tactics, or motivation..."
                className="flex-1 rounded-2xl border border-slate-800 bg-slate-950/70 px-4 py-3 text-sm text-slate-100 outline-none transition focus:ring-2 focus:ring-indigo-400"
              />
              <button
                type="submit"
                className="rounded-2xl bg-indigo-500 px-6 py-3 text-sm font-semibold text-indigo-50 transition hover:-translate-y-0.5 hover:bg-indigo-400"
              >
                Send
              </button>
            </form>
          </div>

          <aside className="flex h-full flex-col gap-5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/50">
            <div>
              <p className="text-sm uppercase tracking-wide text-indigo-300/80">
                Daily coach
              </p>
              <h2 className="text-2xl font-semibold">
                Momentum for {coachSubject}
              </h2>
            </div>
            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <label
                htmlFor="coach-subject"
                className="mb-2 block text-xs uppercase tracking-wide text-slate-400"
              >
                Focus area
              </label>
              <select
                id="coach-subject"
                value={coachSubject}
                onChange={(event) => setCoachSubject(event.target.value)}
                className="w-full rounded-xl border border-slate-800 bg-slate-900 px-3 py-2 text-sm"
              >
                {SUBJECT_OPTIONS.map((subject) => (
                  <option key={subject}>{subject}</option>
                ))}
              </select>
              <p className="mt-4 text-sm text-slate-200">{coach.message}</p>
              <div className="mt-4 space-y-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Habits
                </p>
                <ul className="space-y-1 text-sm">
                  {coach.habits.map((habit) => (
                    <li key={habit} className="flex items-start gap-2">
                      <span className="mt-1 h-2 w-2 rounded-full bg-indigo-400" />
                      <span>{habit}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="mt-4 space-y-2">
                <p className="text-xs uppercase tracking-wide text-slate-400">
                  Reflection
                </p>
                <ul className="space-y-1 text-sm">
                  {coach.reflectionPrompts.map((promptItem) => (
                    <li key={promptItem} className="flex gap-2">
                      <span>★</span>
                      <span>{promptItem}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-[#11151f] p-4">
              <p className="text-sm font-semibold text-slate-200">
                Upcoming on campus
              </p>
              <ul className="mt-3 space-y-3 text-sm">
                {UPCOMING_EVENTS.map((event) => (
                  <li key={event.title}>
                    <p className="font-medium text-indigo-200">{event.title}</p>
                    <p className="text-slate-300">{event.date}</p>
                    <p className="text-xs text-slate-400">{event.location}</p>
                  </li>
                ))}
              </ul>
            </div>
          </aside>
        </section>

        <section className="grid gap-6 lg:grid-cols-3">
          <div className="flex flex-col gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/50">
            <div>
              <p className="text-sm uppercase tracking-wide text-indigo-300/80">
                Planner Lab
              </p>
              <h2 className="text-2xl font-semibold">Build a study sprint</h2>
            </div>

            <form onSubmit={handleStudyPlanSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="plan-subject"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Subject
                </label>
                <select
                  id="plan-subject"
                  value={studySubject}
                  onChange={(event) => setStudySubject(event.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                >
                  {SUBJECT_OPTIONS.map((subject) => (
                    <option key={`plan-${subject}`}>{subject}</option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="plan-goal"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Goal focus
                </label>
                <input
                  id="plan-goal"
                  value={studyGoal}
                  onChange={(event) => setStudyGoal(event.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                  placeholder="Pass the exam, finish project, etc."
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <label
                    htmlFor="plan-weeks"
                    className="text-xs uppercase tracking-wide text-slate-400"
                  >
                    Weeks
                  </label>
                  <input
                    type="number"
                    min={2}
                    max={16}
                    id="plan-weeks"
                    value={studyWeeks}
                    onChange={(event) => setStudyWeeks(Number(event.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                  />
                </div>
                <div className="space-y-2">
                  <label
                    htmlFor="plan-hours"
                    className="text-xs uppercase tracking-wide text-slate-400"
                  >
                    Hours / week
                  </label>
                  <input
                    type="number"
                    min={3}
                    max={30}
                    id="plan-hours"
                    value={studyHours}
                    onChange={(event) => setStudyHours(Number(event.target.value))}
                    className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="plan-focus"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Focus areas
                </label>
                <input
                  id="plan-focus"
                  value={studyFocus}
                  onChange={(event) => setStudyFocus(event.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                  placeholder="Separate by commas"
                />
              </div>

              <div className="space-y-2">
                <label
                  htmlFor="plan-confidence"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Current confidence
                </label>
                <select
                  id="plan-confidence"
                  value={studyConfidence}
                  onChange={(event) =>
                    setStudyConfidence(event.target.value as ConfidenceLevel)
                  }
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                >
                  <option value="beginner">Just starting out</option>
                  <option value="intermediate">Comfortable with basics</option>
                  <option value="advanced">Ready for advanced practice</option>
                </select>
              </div>

              <button
                type="submit"
                className="w-full rounded-2xl bg-emerald-500 px-4 py-3 text-sm font-semibold text-emerald-50 transition hover:-translate-y-0.5 hover:bg-emerald-400"
              >
                Generate plan
              </button>
            </form>

            {studyPlan && (
              <div className="space-y-4 rounded-2xl border border-emerald-500/40 bg-emerald-500/10 p-4 text-sm text-emerald-100">
                <p className="font-semibold">{studyPlan.summary}</p>
                <p className="text-emerald-200">
                  Weekly hours target: {studyPlan.weeklyHours}
                </p>
                <div className="space-y-3">
                  <p className="text-xs uppercase tracking-wide text-emerald-300/80">
                    Milestones
                  </p>
                  <ul className="space-y-2">
                    {studyPlan.milestones.slice(0, 4).map((milestone) => (
                      <li key={`milestone-${milestone.week}`}>
                        <p className="font-medium text-emerald-200">
                          Week {milestone.week}: {milestone.theme}
                        </p>
                        <ul className="ml-3 list-disc space-y-1 text-emerald-100/90">
                          {milestone.objectives.map((objective) => (
                            <li key={objective}>{objective}</li>
                          ))}
                        </ul>
                      </li>
                    ))}
                  </ul>
                </div>
                <div className="space-y-2">
                  <p className="text-xs uppercase tracking-wide text-emerald-300/80">
                    Daily habits
                  </p>
                  <ul className="ml-3 list-disc space-y-1 text-emerald-100/90">
                    {studyPlan.dailyHabits.map((habit) => (
                      <li key={habit}>{habit}</li>
                    ))}
                  </ul>
                </div>
                <p className="text-xs uppercase tracking-wide text-emerald-300/80">
                  Readiness marker
                </p>
                <p className="text-emerald-100">{studyPlan.checkpoint}</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-4 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/50">
            <div>
              <p className="text-sm uppercase tracking-wide text-indigo-300/80">
                Quiz generator
              </p>
              <h2 className="text-2xl font-semibold">Test your recall</h2>
            </div>

            <form onSubmit={handleQuizSubmit} className="space-y-4">
              <div className="space-y-2">
                <label
                  htmlFor="quiz-subject"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Subject
                </label>
                <select
                  id="quiz-subject"
                  value={quizSubject}
                  onChange={(event) => setQuizSubject(event.target.value)}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                >
                  {SUBJECT_OPTIONS.map((subject) => (
                    <option key={`quiz-${subject}`}>{subject}</option>
                  ))}
                </select>
              </div>
              <div className="space-y-2">
                <label
                  htmlFor="quiz-count"
                  className="text-xs uppercase tracking-wide text-slate-400"
                >
                  Questions
                </label>
                <input
                  type="number"
                  min={1}
                  max={5}
                  id="quiz-count"
                  value={quizCount}
                  onChange={(event) => setQuizCount(Number(event.target.value))}
                  className="w-full rounded-xl border border-slate-800 bg-slate-950/80 px-3 py-2 text-sm"
                />
              </div>
              <button
                type="submit"
                className="w-full rounded-2xl bg-blue-500 px-4 py-3 text-sm font-semibold text-blue-50 transition hover:-translate-y-0.5 hover:bg-blue-400"
              >
                Generate quiz
              </button>
            </form>

            {quiz.length > 0 && (
              <div className="space-y-4 rounded-2xl border border-blue-500/40 bg-blue-500/10 p-4 text-sm text-blue-100">
                <p className="font-semibold">
                  {quizSubject} quiz — practice and then check explanations.
                </p>
                <ol className="space-y-4">
                  {quiz.map((question, index) => (
                    <li key={question.prompt} className="space-y-2">
                      <p className="font-medium">
                        {index + 1}. {question.prompt}
                      </p>
                      <ul className="space-y-1">
                        {question.options.map((option) => (
                          <li key={`${question.prompt}-${option}`}>• {option}</li>
                        ))}
                      </ul>
                      <p className="text-xs uppercase tracking-wide text-blue-300/80">
                        Answer
                      </p>
                      <p>{question.answer}</p>
                      <p className="text-blue-200/90">{question.explanation}</p>
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-5 rounded-3xl border border-slate-800/80 bg-slate-900/60 p-6 shadow-lg shadow-slate-950/50">
            <div>
              <p className="text-sm uppercase tracking-wide text-indigo-300/80">
                Community Builder
              </p>
              <h2 className="text-2xl font-semibold">Lead the learning vibe</h2>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-sm font-semibold text-slate-200">
                Club ideas to launch
              </p>
              <ul className="mt-3 space-y-3 text-sm">
                {CLUB_IDEAS.map((club) => (
                  <li key={club.name}>
                    <p className="font-medium text-indigo-200">{club.name}</p>
                    <p className="text-slate-300">{club.description}</p>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4">
              <p className="text-sm font-semibold text-slate-200">
                Quick wins checklist
              </p>
              <ul className="mt-3 list-disc space-y-2 pl-5 text-sm text-slate-300">
                <li>Sync with classmates and align on weekly priorities.</li>
                <li>
                  Share your study plan with a teacher for feedback or adjustments.
                </li>
                <li>Schedule a mini-retrospective every Sunday night.</li>
                <li>
                  Celebrate progress — log wins in your journal or school app.
                </li>
              </ul>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-950/60 p-4 text-sm text-slate-300">
              <p className="font-semibold text-slate-100">Wellness pulse</p>
              <p className="mt-2">
                Choose one reset ritual this week: a mindful walk, guided
                breathing, or a tech-free creative sprint. Momentum thrives when
                energy and focus get equal care.
              </p>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
