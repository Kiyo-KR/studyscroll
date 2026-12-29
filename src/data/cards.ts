export type ExplanationCardData = {
  id: string;
  type: "explanation";
  topic: string;
  title: string;
  body: string;
  example: string;
};

export type QuizCardData = {
  id: string;
  type: "quiz";
  topic: string;
  question: string;
  options: string[];
  correctIndex: number; // position of the right answer, counting from 0
  explanation: string;
};

export type Card = ExplanationCardData | QuizCardData;

export const cards: Card[] = [
  {
    id: "os-basics",
    type: "explanation",
    topic: "Basics",
    title: "What is an operating system?",
    body: "An operating system (OS) is the software that manages your computer's hardware and lets other programs use it. It shares the processor, memory, storage and devices between them.",
    example: "Windows, macOS, Linux, Android and iOS are all operating systems.",
  },
  {
    id: "os-basics-quiz",
    type: "quiz",
    topic: "Basics",
    question: "Which of these is a main job of an operating system?",
    options: [
      "Writing your essays",
      "Sharing hardware between programs",
      "Making the internet faster",
      "Building the processor",
    ],
    correctIndex: 1,
    explanation: "The OS decides which program gets the processor, memory and devices, and when.",
  },
  {
    id: "kernel",
    type: "explanation",
    topic: "Kernel",
    title: "The kernel",
    body: "The kernel is the core of the operating system. It has full control of the hardware. Ordinary programs run with limited permissions and ask the kernel for help through system calls.",
    example: "When an app saves a file, it makes a system call and the kernel writes to the disk.",
  },
  {
    id: "kernel-quiz",
    type: "quiz",
    topic: "Kernel",
    question: "How does an ordinary program ask the kernel to do something?",
    options: ["A system call", "A screenshot", "A restart", "A bookmark"],
    correctIndex: 0,
    explanation: "A system call is the controlled doorway from a program into the kernel. It keeps programs from touching hardware directly.",
  },
  {
    id: "processes",
    type: "explanation",
    topic: "Processes",
    title: "Processes and threads",
    body: "A process is a program that is running, with its own memory. A thread is a path of work inside a process. Threads in the same process share that memory.",
    example: "A web browser may use one process per tab, with several threads in each.",
  },
  {
    id: "processes-quiz",
    type: "quiz",
    topic: "Processes",
    question: "What do threads in the same process share?",
    options: ["Nothing at all", "The process's memory", "Only the keyboard", "A separate computer"],
    correctIndex: 1,
    explanation: "Threads share their process's memory. That makes talking to each other easy, but they must take care not to overwrite each other's data.",
  },
  {
    id: "scheduling",
    type: "explanation",
    topic: "Scheduling",
    title: "CPU scheduling",
    body: "A processor core runs one thread at a time (some chips can run two). The scheduler switches between threads so quickly that many programs seem to run at once.",
    example: "In round-robin scheduling, each waiting thread gets a short turn, called a time slice.",
  },
  {
    id: "scheduling-quiz",
    type: "quiz",
    topic: "Scheduling",
    question: "In round-robin scheduling, what happens when a thread's time slice ends?",
    options: [
      "It is deleted",
      "The computer shuts down",
      "It goes to the back of the queue",
      "It runs forever",
    ],
    correctIndex: 2,
    explanation: "The thread is paused and waits for its next turn, so every thread gets a fair share.",
  },
  {
    id: "virtual-memory",
    type: "explanation",
    topic: "Memory",
    title: "Virtual memory",
    body: "Virtual memory gives each process its own private view of memory. The OS maps that view onto real memory (RAM) in fixed-size blocks called pages, and can move unused pages to disk.",
    example: "With many apps open, a computer may slow down because it keeps swapping pages to and from disk.",
  },
  {
    id: "virtual-memory-quiz",
    type: "quiz",
    topic: "Memory",
    question: "What is a page fault?",
    options: [
      "A typo on a web page",
      "A broken RAM chip",
      "Using a page that is not currently in RAM",
      "A full recycle bin",
    ],
    correctIndex: 2,
    explanation: "When a program uses a page that is not in RAM, the OS steps in, loads it, and lets the program carry on. It is often completely normal.",
  },
];
