import type { Lesson } from "../../types";

// Content revision 2. These lessons extend the published networking course with
// the computing foundations that Curriculum 3.0 places before deeper networking.
// Published lesson IDs, quiz IDs and lab IDs are never renamed.
const howComputersWork: Lesson = {
  id: "how-computers-work",
  number: 4,
  title: "How Computers Work",
  zh: "计算机如何工作",
  description:
    "Follow one instruction from memory to result, and learn why speed is a chain of trade-offs.",
  minutes: 60,
  available: true,
  introducedIn: 2,
  category: "计算机基础",
  brief: {
    prerequisites: [
      "You can open an application, save a file and find it again. No programming experience is required.",
      "You have seen a slow computer before. This lesson replaces guessing with measurement.",
      "Lesson 1 is useful background, but no networking knowledge is required here.",
    ],
    technicalGoals: [
      "Trace fetch, decode, execute and write-back for one machine instruction, and explain why a real CPU may pipeline those stages.",
      "Explain the register–cache–RAM–storage hierarchy with temporal and spatial locality, cache lines, latency and bandwidth.",
      "Separate memory-bound execution (waiting on memory latency or bandwidth) from memory pressure, paging and thrashing.",
      "Use CPU, memory and disk evidence to classify a slow workload, and say which measurement would confirm the claim.",
      "Distinguish a program stored on disk from the process that runs in memory.",
    ],
    englishGoals: [
      "Use fetch, decode, execute and write back as precise technical verbs for what a processor does.",
      "Use latency, bandwidth, working set and memory pressure to describe performance without confusing them.",
      "Explain cause and evidence with because, whereas and therefore.",
    ],
    completion:
      "完成标准：用一条指令的取指、译码、执行与写回解释「打开程序」发生了什么；说明 memory-bound 与 memory pressure / paging 的区别；用 CPU、内存、磁盘三类证据判断一个慢场景的瓶颈，并指出还需要补充哪项证据。",
  },
  objectives: [
    "Describe the fetch-decode-execute-write-back cycle in your own words and explain how a pipeline overlaps it.",
    "Explain why RAM is faster than an SSD but loses its contents when power is off, and when a cache hit or miss occurs.",
    "Distinguish a memory-bound workload from memory pressure and paging, with evidence for each.",
    "Use Task Manager and Resource Monitor evidence to classify a slow task as CPU-bound, memory-bound or I/O-bound.",
  ],
  sections: [
    {
      id: "hsw-case-study",
      title: "A slow laptop is a clue, not a diagnosis",
      text: "At 09:10, Ada opens twelve browser tabs and joins a video call. The fan becomes loud, the cursor lags, and the call freezes for two seconds. She concludes that the internet is slow. Her colleague opens Task Manager and reads a different story: the CPU is at 96%, memory is at 91%, the disk is busy 100% of the time, and the network is almost idle.\n\nThe same symptom can come from four different limiting resources. A CPU-bound task waits for computation. A memory-bound task waits for data: the values may fit in RAM, but memory access latency or bandwidth keeps the processor waiting. An I/O-bound task waits for storage or network. A network-bound task waits for packets. Each explanation predicts a different measurement, so measure before buying anything. A single number such as 95% memory use is not a diagnosis; it may be healthy cache.\n\nMemory use is not the same thing as memory pressure. Operating systems deliberately fill free RAM with cached data, so a machine can show high memory use and still be comfortable. Pressure appears when the working set no longer fits and the system begins paging. Section 6 separates memory-bound execution, memory pressure, paging and thrashing, because confusing them leads to the wrong upgrade.\n\nThis lesson builds the model behind those words. It is not a tour of hardware names. It is a way to predict which resource will become the bottleneck when you change a program, a file size or a machine, and to notice when your evidence is still incomplete.",
    },
    {
      id: "hsw-instruction-cycle",
      title: "The fetch-decode-execute cycle",
      text: "A machine instruction is the basic unit of work defined by a processor's instruction set architecture (ISA), encoded as an opcode plus the operands it needs. One instruction may be decoded into several micro-operations, the smaller internal steps a particular core actually performs; the instruction set defines which instructions an architecture can execute. A modern computer is a stored-program machine: the same memory holds instructions and data, and the CPU does not know the difference until it interprets the bits. Modern processors may also use separate instruction and data caches close to the core, even though both ultimately address the same stored program. A special register called the program counter (PC) holds the address of the next instruction; fetch reads the instruction at that address, decode works out the operation and operands, execute performs it, and write-back stores the result in a register or memory.\n\nConsider a four-instruction program. LOAD copies memory[10] into a register called the accumulator (ACC). ADD adds memory[11] to ACC, using the arithmetic logic unit (ALU). STORE writes ACC to memory[12]. HALT stops the program. With memory[10]=7 and memory[11]=5, the result is 12. Write-back is not decoration: memory[12] changes only when STORE writes to it, even though the addition already happened in the ALU.\n\nThe stage names are a teaching model, not a law. A classic pipeline is often drawn as fetch, decode, execute, memory and write-back; some processors merge memory and execute, and some split decode into several stages. This lesson's simulator uses three phases (fetch, decode, execute) and folds write-back into execute, so the STORE result appears during the execute step. Real hardware still needs a write-back path; the simulator just does not draw it as a separate phase.\n\nModern processors overlap instructions in a pipeline: while one instruction executes, the next can be decoded and a third fetched. Overlap primarily increases throughput (instructions completed per second); it does not guarantee lower latency for any single instruction, and a stall can make one instruction slower. Branches, data dependencies and cache misses can stall the pipeline, which is why clock speed alone does not predict performance.\n\nA common misconception is that execute is the only stage that changes anything. The PC changes as instructions advance, load and store instructions move data, and write-back makes a result visible. Another misconception is that every CPU must use exactly these five stages; the stages describe the work that must happen, not a fixed hardware schedule.",
    },
    {
      id: "hsw-memory-hierarchy",
      title: "Why memory is a hierarchy, not one bucket",
      text: "Registers sit inside the processor and hold only a few values, but they are the fastest storage. Small L1 and L2 caches usually sit beside each core, while a larger last-level cache (often L3) is shared by several cores; all of them keep recently used data close. RAM is much larger and slower, and an SSD or hard disk is larger and slower again. The hierarchy exists because fast memory is expensive and physically close to the core, while large memory has to be farther away. The exact numbers change every year, but the order of magnitude does not: a register access is a fraction of a nanosecond, cache is a few nanoseconds, RAM is tens to hundreds of nanoseconds, and an SSD is tens of microseconds.\n\nA cache works because programs reuse data. Temporal locality means the same value is used again soon, as when a loop repeatedly reads a counter. Spatial locality means nearby addresses are used together, as when a loop walks through an array. Memory moves in cache lines, typically 64 bytes, so touching one byte can bring its neighbours along. A cache hit means the data was already in cache; a cache miss means the request retrieves data from a slower level. Cache lines and hits are why sequential access often beats random access.\n\nLatency and bandwidth are different. Latency is how long one request takes; bandwidth is how many bytes can be transferred per second. A bus can have high bandwidth and still make a single dependent access slow. Random pointer chasing is latency-bound because each address depends on the previous value; streaming a large file is bandwidth-bound because the bytes are independent but plentiful.\n\nThis is the case that memory-bound language often misses. An array can fit in memory and still leave the CPU waiting: if the access pattern has poor locality, most reads miss cache and pay the RAM latency, and if the program demands bytes faster than the memory system can deliver, it saturates memory bandwidth. No swapping is involved. The fix may be a better layout or fewer dependent accesses, not more RAM.\n\nRAM is volatile: it loses its contents when power is removed. An SSD keeps data without power, but it is not a backup. A file can be deleted, a disk can fail, and a laptop can be lost. The hierarchy explains speed, not safety.",
    },
    {
      id: "hsw-data-flow",
      title: "From keystroke to pixels",
      text: "When you press a key, a controller detects the electrical change and reports an event. The operating system's device driver receives that event, translates it into a form the system understands, and delivers it to the focused application. The application updates memory, the CPU runs the code that reacts, and the graphics processor (GPU) draws the new frame. A network packet follows a similar path through a network interface and its driver. In every case, data moves between a device and memory before software can use it.\n\nMemory is byte-addressable: every byte has its own address. A character such as A is stored as a number using an encoding such as UTF-8, so a text file is bytes plus an agreed interpretation. This is why a file can look like gibberish in the wrong program: the bytes are intact, but the interpretation is wrong. It is also why file size and character count are not always the same number.\n\nMany devices write directly into memory with direct memory access (DMA), so the CPU does not copy every byte itself. The CPU programs the controller; completion commonly raises an interrupt, though polling and other completion mechanisms also exist. DMA improves throughput and frees the processor, but it also means a buggy driver can corrupt memory, which is why drivers and IOMMU protections matter.\n\nA common misconception is that the CPU personally copies every byte from every device. In practice, controllers and DMA engines move most data; the CPU coordinates and consumes it. The abstraction is clean only while the implementation is correct.",
    },
    {
      id: "hsw-program-run",
      title: "What actually happens when you open an app",
      text: "The icon is not the program. The program is an executable file on storage, containing machine code and data. When you open it, the operating system's loader maps the executable into the process address space and does not load into memory every page up front; individual pages are brought in on demand as the program touches them. This mapping turns a passive file into code and data that the CPU can use. The process then has code, initialized data, a heap for dynamic allocation and a stack for function calls, local variables and return addresses.\n\nMost software is written in a higher-level language and translated before it runs. A compiler translates source code into machine code ahead of time. An interpreter reads and executes a representation of the program while it runs. Some languages use both: bytecode is compiled first and then executed by a virtual machine. The distinction matters because it predicts startup time, portability and when errors appear; a compiler can reject a type error before the program starts, while an interpreter may only discover it on the line it reaches.\n\nA running process is more than its code. It owns memory, open files, network connections and permissions. Two instances of the same executable are two processes with separate state, even though they share the same file on disk. When you close a window, the program may keep running in the background, which is why 'I closed it' and 'it stopped' are different claims.\n\nA common misconception is that the executable is the running program. The file is passive; the process is the active instance with an address space and resources. Another is that compiling and running are the same step: compilation produces code, execution consumes it later.",
    },
    {
      id: "hsw-performance",
      title: "Bottlenecks: CPU-bound, memory-bound, I/O-bound",
      text: "A workload is CPU-bound when the processor is the limiting resource: video encoding, compiling code, or a tight numerical loop. It is memory-bound when the processor waits on the memory system: the theoretical working set may fit in RAM, but access latency, limited bandwidth or cache misses keep the core from making progress. It is I/O-bound when storage or network transfer dominates. The classification is about the limiting resource, not the application's name; a video editor is CPU-bound while exporting and I/O-bound while importing footage.\n\nThe theoretical working set is the set of pages a process actively uses during an interval. Windows reports a process working set with a narrower meaning: the pages currently resident in physical memory for that process, whether or not they are all in active use. A resident working set close to RAM is a warning sign, but it is not by itself proof of memory pressure. If the theoretical working set does not fit, the system faces memory pressure: available physical memory is short, so the kernel reclaims pages and may start paging.\n\nPaging moves fixed-size pages between RAM and disk; swapping moves pages to a swap area, and older systems swapped whole processes. A page fault occurs when a process touches a page that is not in its current working set. A soft fault resolves without disk I/O, for example from the standby list or a shared page already in memory; a hard fault must read the page from a backing store. That backing store is not necessarily the pagefile: it can be an EXE or DLL image, a memory-mapped file, or another file.\n\nCase A: an array fits in RAM, but the program chases pointers through it. Each load depends on the previous one, cache misses cost RAM latency, and the CPU stalls. This is memory-bound without memory pressure; evidence is high cache-miss or stall rates, low instructions per cycle, and no paging activity. Case B: the theoretical working set exceeds RAM, the kernel pages, hard faults and Pages/sec rise, the disk queue grows and the machine feels frozen. Both cases are slow, but only Case B is paging. Hard faults alone do not prove pagefile swapping; confirm which backing store and which disk traffic is involved.\n\nMeasurements must be read together. Page Faults/sec counts soft and hard faults. Pages Input/sec counts pages read from disk to resolve hard faults, while Pages Output/sec counts modified pages written back to disk to free physical memory. Pages/sec is their sum, not a count of hard-fault reads; it measures fault-related disk page I/O, and its pages can come from a pagefile, an image or a memory-mapped file rather than the pagefile alone. Ninety-five percent memory use can be healthy cache, so it does not prove swapping. Useful evidence includes available memory, the resident working set, Hard Faults/sec in Resource Monitor, Pages Input/Output/sec, disk queue or active time, and CPU wait/stall counters. High disk activity can also be a backup or an update, so ask whether the disk traffic is fault-driven and which file is being read. Throughput (work per second) and latency (time per operation) can point in different directions: high-bandwidth storage still feels slow when each request waits in a long queue.",
    },
    {
      id: "hsw-misconceptions",
      title: "Three expensive misconceptions",
      text: "The first misconception is that a higher clock speed always means a faster computer. Real performance depends on how many instructions a core completes per cycle, how many cores do useful work, how much cache is available and whether the cooling system can sustain the clock. A laptop that throttles under load can be slower than a lower-clocked desktop.\n\nThe second is that closing applications always frees memory for other work. Operating systems use free RAM for caching, and unused memory is wasted memory. Closing an application can help when it holds a large working set, but the number of open windows is not a measurement. Likewise, high memory use alone is not proof of memory pressure; check fault types and whether the disk traffic comes from the pagefile before concluding that the machine is swapping.\n\nThe third is that a registry cleaner or 'optimizer' makes a machine faster. At best it changes little; at worst it removes settings that software depends on. Prefer measurable actions: remove startup programs you recognize, keep free disk space, update drivers from the vendor and back up before changing system settings. A slow machine is a diagnostic problem before it is a shopping problem.",
    },
    {
      id: "hsw-summary",
      title: "What you can now explain",
      text: "You can now describe one instruction as fetch, decode, execute and write-back, and explain why a real CPU may pipeline those stages while a teaching model may merge them. You can place registers, cache, RAM and storage on a speed hierarchy and explain locality, cache lines, hits, misses, latency and bandwidth.\n\nYou can distinguish a program on disk from a process in memory with an address space, heap and stack. You can classify a slow workload by its limiting resource, and you can separate memory-bound execution from memory pressure, paging and thrashing instead of treating them as synonyms.\n\nThe operating system is the next layer. It decides which process runs, which memory pages are resident, and which file a path refers to. The next lesson opens that layer and shows how the same hardware becomes many isolated programs.",
    },
  ],
  vocabulary: [
    {
      word: "program counter",
      zh: "程序计数器",
      definition:
        "A register that holds the address of the next instruction to fetch.",
      example:
        "The program counter holds the address of the next instruction to fetch.",
      aliases: ["PC"],
    },
    {
      word: "operand",
      zh: "操作数",
      definition: "A value or location that an instruction reads or writes.",
      example:
        "The ADD instruction reads two operands and writes one result.",
    },
    {
      word: "ALU",
      zh: "算术逻辑单元",
      definition:
        "The part of a CPU that performs arithmetic and logic operations.",
      example: "The ALU adds the two register values.",
      aliases: ["arithmetic logic unit"],
    },
    {
      word: "pipeline",
      zh: "流水线",
      definition:
        "A technique that overlaps stages of several instructions to increase throughput.",
      example:
        "A pipeline keeps several instructions in flight at once.",
    },
    {
      word: "temporal locality",
      zh: "时间局部性",
      definition:
        "The tendency to reuse the same data soon after it was accessed.",
      example: "Temporal locality makes a loop counter stay in cache.",
    },
    {
      word: "spatial locality",
      zh: "空间局部性",
      definition:
        "The tendency to access nearby memory addresses together.",
      example:
        "Spatial locality makes sequential array access cache-friendly.",
    },
    {
      word: "cache line",
      zh: "缓存行",
      definition: "The fixed-size block of memory moved into a cache.",
      example:
        "A cache line is typically 64 bytes on a modern CPU.",
      aliases: ["cache lines"],
    },
    {
      word: "working set",
      zh: "工作集",
      definition:
        "The set of pages a process actively uses over an interval (the theoretical working set); Windows also reports a process working set meaning the pages currently resident in physical memory.",
      example:
        "If the theoretical working set exceeds RAM, the system starts paging.",
    },
    {
      word: "address space",
      zh: "地址空间",
      definition:
        "The range of addresses a process can use, isolated from other processes.",
      example: "Each process has its own address space.",
    },
    {
      word: "heap",
      zh: "堆",
      definition:
        "The memory area used for dynamic allocation while a program runs.",
      example:
        "The loader reserves a heap for objects created at runtime.",
    },
    {
      word: "stack",
      zh: "栈",
      definition:
        "The memory area holding function calls, local variables and return addresses.",
      example: "Each function call pushes a frame onto the stack.",
    },
    {
      word: "bytecode",
      zh: "字节码",
      definition:
        "An intermediate instruction format executed by a virtual machine.",
      example:
        "Bytecode is compiled once and then run by a virtual machine.",
    },
    {
      word: "virtual machine",
      zh: "虚拟机",
      definition:
        "Software that executes an instruction format as if it were a computer.",
      example:
        "A virtual machine runs bytecode on different host platforms.",
    },
    {
      word: "throughput",
      zh: "吞吐量",
      definition:
        "The amount of work or data completed per unit of time.",
      example:
        "DMA increases throughput by moving data without CPU copies.",
    },
    {
      word: "latency",
      zh: "延迟",
      definition: "The time from a request to its result.",
      example:
        "Memory latency is why a cache miss can stall the CPU.",
    },
    {
      word: "fetch",
      zh: "取指",
      definition: "To read the next instruction from memory.",
      example:
        "The CPU fetches the instruction at the program counter.",
    },
    {
      word: "decode",
      zh: "译码",
      definition:
        "To interpret an instruction's opcode and operands.",
      example:
        "The decoder identifies ADD and its two operands.",
    },
    {
      word: "execute",
      zh: "执行",
      definition:
        "To carry out the operation that an instruction specifies.",
      example: "The CPU executes ADD in the ALU.",
    },
    {
      word: "allocate",
      zh: "分配",
      definition: "To reserve memory or a resource for later use.",
      example:
        "The program allocates a buffer before reading the file.",
      aliases: ["allocation"],
    },
    {
      word: "retrieve",
      zh: "取回",
      definition: "To read stored data and bring it back for use.",
      example:
        "The cache retrieves a line from RAM after a miss.",
    },
    {
      word: "overlap",
      zh: "重叠执行",
      definition:
        "To run parts of different instructions at the same time.",
      example:
        "Pipelining overlaps fetch, decode and execute.",
    },
    {
      word: "map",
      zh: "映射到",
      definition:
        "To associate an address, file or object with another location.",
      example:
        "The loader maps the executable into the process address space.",
    },
    {
      word: "swap",
      zh: "交换（换页）",
      definition:
        "To move pages between RAM and disk when memory is tight.",
      example:
        "The system begins to swap when the working set exceeds RAM.",
      aliases: ["swaps", "swapping", "swapped"],
    },
    {
      word: "throttle",
      zh: "降频",
      definition:
        "To reduce a processor's clock to stay within power or temperature limits.",
      example:
        "The laptop throttles under sustained load and becomes slower.",
    },
    {
      word: "load",
      zh: "载入",
      definition:
        "To copy data or an instruction from memory into a register, or from storage into memory.",
      example: "LOAD copies memory[10] into the accumulator.",
    },
    {
      word: "store",
      zh: "存储（写入）",
      definition: "To write a value from a register into memory.",
      example: "STORE writes the accumulator to memory[12].",
    },
    {
      word: "write back",
      zh: "写回",
      definition:
        "The stage that writes an instruction's result to a register or memory.",
      example:
        "Write back makes the result visible after execute.",
      aliases: ["write-back", "writes back"],
    },
    {
      word: "load into memory",
      zh: "载入内存",
      definition:
        "To copy code or data from storage into RAM before use.",
      example:
        "The loader maps the file and does not need to load into memory every page before execution starts.",
    },
    {
      word: "fit in memory",
      zh: "可装入内存",
      definition:
        "To be small enough to reside in available RAM at once.",
      example:
        "When the whole array does not fit in memory, the system pages.",
      aliases: ["fits in memory"],
    },
    {
      word: "memory access",
      zh: "内存访问",
      definition: "A read or write that reaches a level of memory.",
      example:
        "A cache miss turns one memory access into a slower trip to RAM.",
    },
    {
      word: "direct memory access",
      zh: "直接内存访问",
      definition:
        "A mechanism that lets a device transfer data to or from memory without the CPU copying each byte.",
      example:
        "Direct memory access moves disk blocks while the CPU works on other tasks.",
      aliases: ["DMA"],
    },
    {
      word: "CPU-bound",
      zh: "受 CPU 限制的",
      definition:
        "Limited by processor computation rather than waiting for memory or I/O.",
      example: "Video export is CPU-bound on most laptops.",
      aliases: ["CPU-bound workload"],
    },
    {
      word: "memory-bound",
      zh: "受内存限制的",
      definition:
        "Limited by memory access latency or bandwidth, even when the data fits in RAM.",
      example:
        "A pointer-chasing loop can be memory-bound without any swapping.",
    },
    {
      word: "I/O-bound",
      zh: "受 I/O 限制的",
      definition:
        "Limited by storage or network transfer rather than computation.",
      example: "Copying thousands of small files is I/O-bound.",
    },
    {
      word: "paging",
      zh: "分页",
      definition:
        "Moving fixed-size pages between RAM and disk as memory pressure changes.",
      example:
        "Paging appears when the working set no longer fits in RAM.",
    },
    {
      word: "thrashing",
      zh: "抖动",
      definition:
        "Severe slowdown caused by continuous page faults and page replacement.",
      example:
        "Thrashing leaves the CPU mostly idle while the disk stays busy.",
    },
    {
      word: "page fault",
      zh: "缺页",
      definition: "An access to a page that is not in the process's working set; a soft fault needs no disk I/O, while a hard fault must read from a backing store such as a pagefile, image or memory-mapped file.",
      example:
        "A hard page fault reads the page from a backing store, which is not always the pagefile.",
      aliases: ["page faults"],
    },
    {
      word: "memory pressure",
      zh: "内存压力",
      definition:
        "A shortage of available physical memory that forces reclaiming or paging.",
      example:
        "Rising hard faults and a large working set indicate memory pressure.",
    },
    {
      word: "device driver",
      zh: "设备驱动程序",
      definition:
        "Operating-system code that controls a hardware device.",
      example:
        "The device driver programs the controller and handles interrupts.",
      aliases: ["device drivers"],
    },
    {
      word: "GPU",
      zh: "图形处理器",
      definition:
        "A processor optimized for parallel graphics and data work.",
      example:
        "The GPU draws the next frame after the CPU updates the scene.",
      aliases: ["graphics processor"],
    },
    {
      word: "byte-addressable",
      zh: "按字节寻址",
      definition:
        "Describing memory in which every byte has its own address.",
      example:
        "Byte-addressable memory gives each character a distinct address.",
    },
    {
      word: "UTF-8",
      zh: "UTF-8 编码",
      definition:
        "A variable-width encoding of Unicode text using bytes.",
      example: "UTF-8 stores the letter A as a single byte.",
    },
    {
      word: "controller",
      zh: "控制器",
      definition:
        "Hardware that operates a device and reports events to the CPU.",
      example: "The keyboard controller reports a key press.",
    },
    {
      word: "encoding",
      zh: "编码",
      definition:
        "An agreed mapping from characters or values to bytes.",
      example:
        "The same bytes look wrong when decoded with the wrong encoding.",
    },
    {
      word: "core",
      zh: "核心",
      definition: "An independent processing unit inside a CPU.",
      example: "A quad-core CPU can run four instruction streams.",
    },
    {
      word: "clock speed",
      zh: "时钟速度",
      definition:
        "The number of clock cycles per second, not a complete measure of performance.",
      example:
        "Higher clock speed helps only if the core does more useful work per cycle.",
    },
    {
      word: "executable",
      zh: "可执行文件",
      definition:
        "A file containing machine code and data that the operating system can load.",
      example:
        "The executable is stored on disk until the loader starts it.",
    },
    {
      word: "loader",
      zh: "加载器",
      definition:
        "The operating-system component that maps an executable into a process.",
      example:
        "The loader assigns an address space and starts at the entry point.",
    },
    {
      word: "interpreter",
      zh: "解释器",
      definition:
        "A program that executes source or bytecode while reading it.",
      example:
        "An interpreter can run a script without a separate compile step.",
    },
    {
      word: "machine instruction",
      zh: "机器指令",
      definition:
        "An instruction encoded for a specific processor, with an opcode and operands.",
      example:
        "A machine instruction combines an operation code with its operands.",
    },
    {
      word: "source code",
      zh: "源代码",
      definition:
        "Human-written program text before compilation or interpretation.",
      example:
        "A compiler translates source code into machine instructions.",
    },
    {
      word: "register",
      zh: "寄存器",
      definition:
        "A very small, very fast storage location inside the processor used for current values; special registers include the program counter and accumulator.",
      example: "The ADD instruction writes its result into a register.",
    },
    {
      word: "volatile",
      zh: "易失的",
      definition:
        "Losing stored contents when electrical power is removed; volatile memory is fast but cannot preserve data across a reboot.",
      example:
        "RAM is volatile, so an unsaved document disappears after a power cut.",
    },
    {
      word: "accumulator",
      zh: "累加寄存器",
      definition:
        "A register that holds an intermediate result, such as a running sum.",
      example: "The accumulator holds the sum while ADD runs.",
      aliases: ["ACC"],
    },
    {
      word: "opcode",
      zh: "操作码",
      definition:
        "The part of a machine instruction that selects the operation to perform.",
      example: "The opcode tells the decoder to perform ADD.",
      aliases: ["operation code"],
    },
    {
      word: "instruction set",
      zh: "指令集",
      definition:
        "The set of machine instructions a processor architecture can execute.",
      example: "The instruction set defines which operations the CPU supports.",
      aliases: ["ISA"],
    },
    {
      word: "micro-operation",
      zh: "微操作",
      definition:
        "A small internal step into which a machine instruction may be decoded.",
      example: "One machine instruction can become several micro-operations.",
      aliases: ["micro-operations", "micro-op"],
    },
    {
      word: "interrupt",
      zh: "中断",
      definition:
        "A signal that makes the processor stop current work and run a handler.",
      example: "A device can raise an interrupt when its transfer completes.",
    },
    {
      word: "memory bandwidth",
      zh: "内存带宽",
      definition:
        "The maximum rate at which data can move between the processor and memory.",
      example:
        "Streaming an array can saturate memory bandwidth even when it fits in RAM.",
    },
  ],
  labs: ["cpu"],
  commands: [
    {
      command: "Get-Process | Sort-Object CPU -Descending | Select-Object -First 5",
      explanation:
        "按累计 CPU 时间排序，先看是谁在消耗处理器。这个数字是累计秒数，不是当前占用率；要判断瞬时负载，请用任务管理器的“CPU”列，或间隔一段时间取两次差值。",
    },
    {
      command: "Get-CimInstance Win32_OperatingSystem | Select-Object TotalVisibleMemorySize,FreePhysicalMemory",
      explanation:
        "查看物理内存总量与空闲量（KB）。空闲内存少不等于内存压力：系统会用空闲内存做缓存；应结合 Page Faults/sec（含软/硬缺页）、Pages/sec（硬缺页引发的磁盘页读写）与进程驻留工作集判断。",
    },
    {
      command: "Get-PSDrive C | Select-Object Used,Free",
      explanation:
        "只表示 C 盘空间用量，不能说明磁盘是否繁忙。磁盘活动率、队列长度请在任务管理器或资源监视器查看；磁盘写满与磁盘正在频繁读写是两件事。",
    },
    {
      command:
        "Get-CimInstance Win32_PerfFormattedData_PerfOS_Memory | Select-Object AvailableMBytes,PageFaultsPersec,PagesPersec,PagesInputPersec,PagesOutputPersec",
      explanation:
        "读取可用内存（MB）与 Page Faults/sec、Pages/sec、Pages Input/sec、Pages Output/sec，只读、安全。Page Faults/sec 包含软缺页和硬缺页；Pages Input/sec 统计为处理硬缺页而从磁盘读取的页，Pages Output/sec 统计为释放物理内存而写回磁盘的已修改页，Pages/sec 是二者之和，不能简单理解为硬缺页读取次数。它不指向唯一文件：pagefile、映像和内存映射文件都可能产生这些页；资源监视器的 Hard Faults/sec 是进程级硬缺页视图，不能把全部 Pages/sec 都当作 pagefile swapping。",
    },
  ],
  quiz: [
    {
      id: "h1",
      prompt: "Which sequence describes how one instruction is executed?",
      options: [
        "Store, fetch, decode, execute",
        "Fetch, decode, execute, write back",
        "Decode, store, fetch, execute",
        "Execute, fetch, decode, store",
      ],
      answer: 1,
      explanation:
        "The processor fetches the instruction at the program counter, decodes it, executes it, and writes a result back to a register or memory. Some CPUs split or merge these stages, but the work still has to happen.",
    },
    {
      id: "h2",
      prompt:
        "A Windows laptop feels slow. Task Manager shows 95% memory in use, disk active time 100%, and CPU 8%. Resource Monitor shows the process's Hard Faults/sec rising, elevated Pages Input/sec and Pages/sec, and the largest process has a 6 GB resident working set on an 8 GB machine. Which conclusion is best supported?",
      options: [
        "The CPU is the bottleneck and needs an upgrade",
        "Memory pressure with hard faults is likely; confirm whether the disk traffic is pagefile activity or image/mapped-file reads before calling it swapping",
        "High memory use alone proves pagefile swapping, so no further evidence is needed",
        "Page Faults/sec and Pages/sec measure the same thing, so every fault must be reading the pagefile",
      ],
      answer: 1,
      explanation:
        "High memory use can be healthy cache, and a resident working set is not the same as the theoretical working set. Page Faults/sec is the performance counter that includes soft and hard faults; Resource Monitor's Hard Faults/sec is a process-level view of hard faults. Pages Input/sec reads pages to resolve hard faults, Pages Output/sec writes modified pages back to free physical memory, and their sum is Pages/sec. A hard fault can be served from an EXE or DLL image or a memory-mapped file, not only the pagefile. The current evidence supports memory pressure and hard faults; confirm the backing store and disk traffic source before asserting pagefile swapping.",
      feedback: [
        "The CPU is only 8% busy; a faster CPU would not reduce page faults or disk waits.",
        "Correct. A resident working set close to RAM plus Hard Faults/sec and Pages Input/sec activity supports memory pressure; check Resource Monitor to see whether the pagefile, an image or a mapped file is being read before calling it swapping.",
        "High memory use may be cache. Memory use alone does not prove pagefile swapping; fault types and disk targets are still missing.",
        "Hard Faults/sec is not the same as Page Faults/sec: Page Faults/sec includes soft and hard faults, while Hard Faults/sec counts hard faults. Pages/sec adds page input/output I/O, and the backing store may be an image or mapped file rather than the pagefile.",
      ],
    },
    {
      id: "h3",
      prompt: "Why does a cached value improve performance?",
      options: [
        "It removes the need to store data permanently",
        "It compresses the value before the CPU reads it",
        "It moves the value to a slower but larger device",
        "It keeps recently used data closer to the processor than RAM",
      ],
      answer: 3,
      explanation:
        "A cache is a small, fast copy of data that would otherwise be fetched from a slower level of the hierarchy. It does not compress the value or make storage permanent.",
    },
    {
      id: "h4",
      prompt: "What is the difference between a program and a process?",
      options: [
        "A program is a file on storage; a process is a running instance with memory and state",
        "A process is a file on storage; a program is a running instance",
        "They are the same thing, but the process has a window",
        "A program can only run once; a process can run many times",
      ],
      answer: 0,
      explanation:
        "The executable file is the program. Loading it creates a process with its own address space, heap, stack, open files and state.",
    },
    {
      id: "h5",
      prompt:
        "A laptop slows down only when exporting a long video. Which resource is most likely limiting?",
      options: [
        "Network latency",
        "CPU time",
        "Disk space",
        "Screen refresh rate",
      ],
      answer: 1,
      explanation:
        "Video export is a compute-heavy task, so the processor is usually the limiting resource unless measurements show otherwise. Measurement still decides: check CPU time and wait states rather than assuming.",
    },
  ],
  exercises: [
    {
      id: "u1",
      level: "Understand",
      prompt:
        "Which statement best explains what the program counter does during execution?",
      options: [
        "It stores the result of the last addition",
        "It holds the address of the next instruction to fetch",
        "It counts how many programs are installed",
        "It measures the temperature of the CPU",
      ],
      answer: 1,
      feedback: [
        "That is the role of a destination register or memory cell, not the PC.",
        "Correct. The PC points at the next instruction, and execution advances by changing it.",
        "The PC has nothing to do with installed software or the number of programs.",
        "Temperature is measured by sensors, not by the program counter.",
      ],
    },
    {
      id: "a1",
      level: "Apply",
      prompt:
        "You edit the value in memory cell 11 and rerun the same three-instruction program. What should change?",
      options: [
        "The number of instructions executed changes",
        "The instruction set of the CPU changes",
        "The stored result changes because the ADD reads cell 11",
        "Nothing changes, because memory is read-only",
      ],
      answer: 2,
      feedback: [
        "The program still has the same instructions; only the data changes.",
        "The instruction set is fixed by the processor, not by a data value.",
        "Correct. The same instruction reads a different input, so the output changes.",
        "Memory holding data is writable; treating it as read-only contradicts the model.",
      ],
    },
    {
      id: "r1",
      level: "Reason",
      prompt:
        "A colleague says: 'The CPU is only at 20%, so the computer cannot be slow.' Why is this claim incomplete?",
      options: [
        "CPU percentage is always wrong",
        "The disk is always the bottleneck",
        "Only memory usage matters",
        "A task can wait on storage or memory while the CPU is mostly idle",
      ],
      answer: 3,
      feedback: [
        "The metric is not always wrong; it is simply one resource among several.",
        "Storage is a common bottleneck, but not automatically the cause.",
        "Memory matters, yet claiming it is the only resource repeats the same mistake.",
        "Correct. Low CPU use with high disk or memory wait still produces a slow experience.",
      ],
    },
    {
      id: "e1",
      level: "Explain",
      prompt:
        "A program's working set fits entirely in RAM, yet its performance is still limited by memory access. Explain why this can happen, and describe the evidence you would collect to distinguish it from memory pressure.",
      hints: [
        "Where does the CPU wait when the data it needs is not in cache?",
        "Consider both latency (time for one access) and bandwidth (bytes per second).",
        "If the system were paging instead, what would happen to page faults, Pages/sec and disk activity?",
        "Start with Task Manager or Resource Monitor; a profiler or hardware performance counters are the next step for cache misses, IPC and memory bandwidth."
      ],
      reference:
        "Fitting in RAM removes the need to page; it does not remove the cost of reaching RAM. If the access pattern has poor locality, each access can miss cache and wait for a memory round trip, which is latency-bound. If the program streams data faster than the memory system can supply it, it can saturate bandwidth. Dependent loads such as pointer chasing can also leave the CPU stalled with little work to overlap. To distinguish this from memory pressure, collect cache-miss or stall counters, instructions per cycle, and memory bandwidth, and check that hard page faults, Pages/sec and paging-driven disk activity stay low while the working set remains below available memory. For a first pass, Task Manager and Resource Monitor provide the resident working set, hard-fault and Pages/sec evidence; a profiler or hardware performance counters add cache-miss, IPC and memory-bandwidth detail, but they are not required to demonstrate the distinction.",
      pitfalls: [
        "Assuming memory-bound always means 'not enough RAM' or swapping.",
        "Looking only at CPU utilisation; a stalled CPU can show low or misleading percentages.",
        "Ignoring the access pattern: sequential streaming is usually bandwidth-bound, while random dependent access is usually latency-bound.",
        "Treating a high resident working set or hard faults as proof that the pagefile is being read.",
      ],
    },
  ],
  practice: {
    label: "WINDOWS / 实践指导",
    intro:
      "Open Task Manager and Resource Monitor, then use Windows Terminal for the read-only commands. Compare cumulative CPU time, available physical memory, Page Faults/sec, Pages/sec and disk activity. Do not treat one number as a diagnosis, and do not assume every hard fault reads the pagefile.",
  },
};


const operatingSystemsBasics: Lesson = {
  id: "operating-systems-basics",
  number: 5,
  title: "Operating Systems Basics",
  zh: "操作系统基础",
  description:
    "See how one processor becomes many programs: processes, scheduling, memory and files.",
  minutes: 60,
  available: true,
  introducedIn: 2,
  category: "操作系统",
  brief: {
    prerequisites: [
      "You can explain the difference between a program on disk and a running program (Lesson 4).",
      "You have seen a Task Manager or Activity Monitor screen and know what a process list looks like.",
      "No Linux experience is required. The next lesson adds the command line.",
    ],
    technicalGoals: [
      "Describe the kernel as the component that mediates access to hardware and enforces isolation.",
      "Trace a process through ready, running and waiting states and explain what a scheduler optimizes.",
      "Explain how virtual memory isolates address spaces and when a page fault requires disk I/O.",
      "Read a resource dashboard and separate CPU, memory, disk and network evidence.",
    ],
    englishGoals: [
      "Use kernel, process and scheduler as nouns with precise scope.",
      "Read 'the process is waiting on I/O' and identify what is blocked and what is not.",
      "Describe a sequence with first, then, while and until.",
    ],
    completion:
      "完成标准：解释「一个 CPU 如何同时运行多个程序」，并用进程状态、调度与虚拟内存三个概念分析一次卡顿。",
  },
  objectives: [
    "Explain what the kernel does and why applications cannot touch hardware directly.",
    "Describe how a scheduler shares one CPU among many processes.",
    "Distinguish a memory leak from a slow disk using evidence.",
  ],
  sections: [
    {
      id: "osb-case-study",
      title: "Two programs, one frozen laptop",
      text: "Ben starts a build and joins a video call. The build stops printing for several seconds and the video stutters. He sees one busy core and high disk active time. Closing the browser is followed by an improvement. That is an association: closing the browser changed several things at once.\n\nTest CPU saturation first: are the relevant cores busy while runnable tasks wait for CPU time? Compare per-core utilization and runnable demand over the same interval. Then test disk contention: do the build and browser issue overlapping requests to the same device while its queue and latency rise? A high disk counter alone cannot tell you which programs made the requests.\n\nI/O waiting means a task is blocked until a device operation completes; it can happen even without competition for the device. Lock contention means a task waits for another task to release a shared resource. To support that hypothesis, look for a blocked thread and identify the lock and its holder. The symptoms alone establish neither mechanism. Measure first, diagnose second.",
    },
    {
      id: "osb-kernel",
      title: "Kernel mode and user mode",
      text: "The kernel is the part of the operating system that runs with elevated privilege. It can configure memory, talk to devices and stop a misbehaving process. Ordinary applications run in user mode, where a bad pointer crashes the program instead of the machine. The boundary is enforced by the processor, not by good manners.\n\nApplications request work through system calls: open a file, read from a socket, create a process. A system call switches into kernel mode, performs a checked operation, and returns a result. This is why an application cannot simply write to a disk sector; it asks the file system, which asks the driver.\n\nDevice drivers also run with high privilege, which is why a faulty driver can cause a system-wide crash while a faulty application usually cannot. The kernel is therefore both an abstraction layer and a security boundary. When people say 'the OS manages hardware', this is the mechanism they mean.",
    },
    {
      id: "osb-process",
      title: "Processes: programs in motion",
      text: "A process is a running instance of a program. It has an identifier (PID), an address space, a set of open files and a security context. Two instances of the same application are two processes that cannot read each other's memory unless they explicitly share it.\n\nA process moves through states. It is ready when it could run but has no CPU. It is running when a core is executing its instructions. It is waiting when it is blocked on I/O, a lock or a timer, and it is terminated when it exits. A process that is waiting does not consume CPU time, even if it is the reason the user is waiting.\n\nThreads are execution units inside a process. They share the process's memory, which makes communication cheap but makes race conditions possible. A single process can use several cores through threads, which is why 'one program' and 'one core' are not the same thing.",
    },
    {
      id: "osb-scheduling",
      title: "The scheduler decides who runs",
      text: "A build is already running when a video call needs CPU time. On one core, only one task runs at a time. To schedule a process is to choose when it gets CPU time. A CPU burst is a stretch of computation between waits or completion. The ready queue holds tasks that could run now but are waiting for the core; a task blocked on I/O is not ready.\n\nFirst Come, First Served (FCFS) is non-preemptive scheduling: take the oldest ready task and let it finish its CPU burst in this model. Round Robin (RR) uses preemptive scheduling. At the end of a time quantum, if a task is unfinished, the scheduler must preempt a process that has not finished and put it at the back of the ready queue. The next ready task gets a turn. In our model, arrivals at that boundary enter before the interrupted task rejoins.",
    },
    {
      id: "osb-memory",
      title: "Virtual memory and the illusion of space",
      text: "Each process sees a virtual address space. The memory management unit uses mappings maintained by the operating system to translate virtual pages to physical frames, subject to access permissions. Pages have fixed sizes for a given mapping, commonly 4 KiB. Separate mappings let two processes use the same virtual address without necessarily sharing the physical frame.\n\nA page fault does not necessarily mean a disk read. In the Windows terms introduced in Lesson 04, a soft fault can be resolved without disk I/O, for example from a standby list page or a shared page already in RAM. A hard fault needs a read from backing store. That store may be a pagefile, an EXE or DLL image, or a memory-mapped file. Protection faults can also signal an invalid access rather than a page to load.\n\nMemory pressure arises when demand makes usable physical memory scarce. Reclaim can start before RAM is exhausted. Clean file-backed pages can be discarded and read from their original file later. Anonymous pages without a reusable copy, or dirty pages whose changes must be kept, may need a write to swap or to the appropriate backing file. Repeated eviction and reload can cause thrashing; neither a single fault nor high RAM use proves it.\n\nA byte-addressed 32-bit address space has a theoretical span of 4 GiB; the usable application range can be smaller. If memory requests cannot be satisfied, an allocation may fail, or the operating system may terminate a process according to its memory policy.",
    },
    {
      id: "osb-filesystem",
      title: "Files are metadata plus bytes",
      text: "A file is not only its contents. The file system stores metadata: size, timestamps, owner, permissions and the block locations. A directory is a mapping from names to those records, not a container that physically holds files. This is why renaming a file inside the same file system is fast: the bytes do not move.\n\nPaths are resolved component by component from a starting point. A lock or an open handle explains the common 'file is in use' message: another process still holds a reference, and deleting the name does not always free the bytes immediately. Journaling file systems record intended changes so that a crash does not leave half-written structures.\n\nMounting attaches a file system at a directory. This is how a USB drive appears under a path and how one tree can span several devices. The abstraction is uniform; the hardware underneath is not.",
    },
    {
      id: "osb-diagnosis",
      title: "Reading a resource dashboard",
      text: "A dashboard is a set of counters, and each counter answers a different question. CPU percentage shows how much time cores spend executing, not how much work completed. Memory shows what is resident, including cache. Disk percentage shows how much time the device is busy, which can be 100% while throughput is tiny if requests are small and random. Network shows bytes and errors, not whether the server is healthy.\n\nStart with the symptom. If input lags but CPU is low, look at disk and memory waits. If a build is slow but the machine is responsive, look at the build's own CPU and I/O. If everything is slow after a driver update, suspect the driver rather than the hardware.\n\nRebooting is a legitimate diagnostic step because it clears leaked memory and stuck drivers, but it destroys evidence. Note the numbers first, then restart. A problem that returns after a reboot is a pattern; a problem that vanishes once may be a transient.",
    },
    {
      id: "osb-summary",
      title: "From windows to a shell",
      text: "You can now explain the kernel as a privileged mediator, a process as a program with state, a scheduler as a policy for sharing cores, and virtual memory as the isolation mechanism that also makes swapping possible. You can also read a dashboard without confusing one counter with a diagnosis.\n\nThe next lesson leaves the graphical interface behind. Linux exposes the same concepts through text: paths, permissions, processes and pipes. The concepts do not change; the vocabulary and the feedback become faster and more precise.",
    },
  ],
  vocabulary: [
    {
      word: "kernel",
      zh: "内核",
      definition:
        "The privileged core of an operating system that manages memory, devices and processes.",
      example:
        "The kernel enforces the boundary between user mode and privileged mode.",
    },
    {
      word: "process",
      zh: "进程",
      aliases: ["processes"],
      definition:
        "A running instance of a program with its own memory, files and state.",
      example: "Each browser tab may run in a separate process.",
    },
    {
      word: "scheduler",
      zh: "调度器",
      definition:
        "The kernel component that decides which runnable task uses a processor next.",
      example: "The scheduler gives interactive tasks a short time slice.",
    },
    {
      word: "context switch",
      aliases: ["context switches"],
      zh: "上下文切换",
      definition:
        "Saving one task's execution state and restoring another's so a core can change tasks.",
      example: "Too many context switches reduce the time spent on useful work.",
    },
    {
      word: "system call",
      zh: "系统调用",
      definition:
        "A controlled request from a user program to the kernel for a privileged operation.",
      example: "Reading a file requires a system call, not direct disk access.",
    },
    {
      word: "virtual memory",
      zh: "虚拟内存",
      definition:
        "An abstraction that gives each process its own address space mapped to physical memory.",
      example:
        "Virtual memory keeps one process from reading another process's data.",
    },
    {
      word: "page table",
      zh: "页表",
      definition:
        "A per-process structure that maps virtual page numbers to physical frames.",
      example: "A page fault makes the kernel consult the page table.",
    },
    {
      word: "schedule a process",
      zh: "调度进程",
      definition: "Choose when a ready process gets CPU time.",
      example: "The kernel must schedule a process before it can run.",
    },
    {
      word: "preempt a process",
      zh: "抢占进程",
      definition:
        "Interrupt a running process without waiting for it to yield.",
      example:
        "The timer lets the kernel preempt a process when its turn expires.",
    },
    {
      word: "waiting time",
      zh: "等待时间",
      definition: "Time spent ready to run but not executing.",
      example: "A process can accumulate waiting time in several turns.",
    },
    {
      word: "turnaround time",
      zh: "周转时间",
      definition: "Elapsed time between arrival and completion.",
      example:
        "A task arriving at 1 and completing at 8 has turnaround time 7.",
    },
    {
      word: "response time",
      zh: "响应时间",
      definition:
        "In this scheduling model, time from arrival until the first CPU turn.",
      example:
        "A short first turn reduces response time without guaranteeing early completion.",
    },
    {
      word: "time quantum",
      zh: "时间片",
      definition: "The maximum length of one Round Robin turn.",
      example:
        "With a time quantum of 2, an unfinished task returns to the ready queue after two units.",
    },
    {
      word: "cpu burst",
      zh: "CPU 执行阶段",
      definition:
        "A stretch of CPU work before blocking or finishing; preemption may divide it into turns.",
      example: "Build needs a CPU burst of five time units.",
      aliases: ["cpu bursts"],
    },
    {
      word: "ready queue",
      zh: "就绪队列",
      definition:
        "Tasks that can run and are waiting to be selected for the CPU.",
      example: "P2 joins the ready queue at time 1.",
      aliases: ["ready queues"],
    },
    {
      word: "first come, first served",
      zh: "先来先服务",
      definition:
        "A policy that dispatches ready tasks in arrival order and does not preempt their CPU bursts.",
      example: "First Come, First Served lets Build finish its burst before the video call begins.",
      aliases: ["fcfs"],
    },
    {
      word: "round robin",
      zh: "时间片轮转",
      definition:
        "A policy that gives ready tasks turns of at most one quantum and rotates unfinished tasks to the back.",
      example: "Round Robin lets the video call run before Build completes.",
      aliases: ["rr"],
    },
    {
      word: "preemptive scheduling",
      zh: "抢占式调度",
      definition:
        "Scheduling that can interrupt a running task before its CPU burst ends.",
      example:
        "Preemptive scheduling lets another ready task run when the quantum expires.",
      aliases: [],
    },
    {
      word: "non-preemptive scheduling",
      zh: "非抢占式调度",
      definition:
        "Scheduling that leaves a running task on the CPU until it blocks, yields or completes its burst.",
      example: "FCFS uses non-preemptive scheduling in the lab.",
      aliases: [],
    },
    {
      word: "fairness",
      zh: "公平性",
      definition:
        "How consistently ready tasks receive service under a policy.",
      example:
        "Fairness matters when a long build competes with repeated short jobs.",
      aliases: [],
    },
    {
      word: "priority",
      zh: "优先级",
      definition: "A ranking used to influence which ready task runs next.",
      example:
        "A system may give audio processing higher priority than background indexing.",
      aliases: ["priorities"],
    },
  ],
  labs: ["os"],
  commands: [
    {
      command: "Get-Process | Sort-Object WS -Descending | Select-Object -First 5 Name,WS,CPU",
      explanation:
        "按工作集（WS，常驻内存）排序，查看哪些进程占用了最多物理内存。",
    },
    {
      command: "Get-CimInstance Win32_OperatingSystem | Select-Object LastBootUpTime,TotalVisibleMemorySize,FreePhysicalMemory",
      explanation:
        "记录开机时间与内存总量，用于判断「重启后是否复发」这类问题。",
    },
    {
      command: "Get-Counter '\\Processor(_Total)\\% Processor Time' -SampleInterval 1 -MaxSamples 3",
      explanation:
        "连续采样 CPU 总占用率。单次读数可能误导，趋势比一个瞬间更有价值。",
    },
  ],
  quiz: [
    {
      id: "o1",
      prompt: "What is the main role of the kernel?",
      options: [
        "To draw the user interface",
        "To mediate access to hardware and enforce isolation between processes",
        "To store files permanently",
        "To translate source code into machine code",
      ],
      answer: 1,
      explanation:
        "The kernel runs with privilege and controls memory, devices and process boundaries so applications cannot bypass them.",
    },
    {
      id: "o2",
      prompt: "A process is in the waiting state. What does that mean?",
      options: [
        "It is using a full CPU core",
        "It has finished and released its memory",
        "It is blocked on I/O, a lock or a timer and cannot use the CPU yet",
        "It has been moved to the ready queue and runs next",
      ],
      answer: 2,
      explanation:
        "Waiting means the process cannot proceed until an event completes, so it does not consume processor time.",
    },
    {
      id: "o3",
      prompt: "Why can a 32-bit process not use more than about 4 GB of memory?",
      options: [
        "The kernel reserves the rest for drivers only",
        "Its addresses are limited to 32 bits",
        "Physical RAM is always split evenly",
        "The file system refuses larger allocations",
      ],
      answer: 1,
      explanation:
        "A 32-bit address can name at most 2^32 bytes, so the address space is limited regardless of installed RAM.",
    },
    {
      id: "o4",
      prompt: "What is a context switch?",
      options: [
        "Saving one task's state and restoring another's on a core",
        "Changing the desktop background",
        "Moving a file between folders",
        "Switching a laptop from battery to power",
      ],
      answer: 0,
      explanation:
        "A context switch changes which task a core is executing, which requires saving and restoring execution state.",
    },
    {
      id: "o5",
      prompt:
        "Disk usage shows 100% while throughput is very low. Which explanation is most plausible?",
      options: [
        "The network cable is unplugged",
        "The CPU is running too many instructions",
        "The memory is completely empty",
        "Many small random requests keep the device busy without moving much data",
      ],
      answer: 3,
      explanation:
        "Disk active time is the fraction of the interval the device was busy. Small random I/O can saturate a device while transferring little data.",
    },
    {
      id: "o6",
      prompt:
        "Three jobs arrive with (arrival time, CPU burst): P1 (0, 5), P2 (1, 3), P3 (2, 1). Under FCFS, what is the CPU order and P2's waiting time?",
      options: [
        "P1 → P2 → P3; P2 waits 4",
        "P1 → P2 → P3; P2 waits 7",
        "P1 → P3 → P2; P2 waits 5",
        "P1 → P2 → P1 → P3 → …; P2 waits 0",
      ],
      answer: 0,
      explanation:
        "FCFS serves ready jobs in arrival order without interrupting a burst.",
      feedback: [
        "P1 runs from 0 to 5. P2 arrives at 1 and first runs at 5, so it waits 5 − 1 = 4.",
        "Seven is P2’s turnaround (8 − 1). Subtract its three CPU units to get four units of waiting.",
        "P3 is shorter, but it arrived after P2. FCFS selects by arrival order, not burst length.",
        "That early alternation is characteristic of RR with a one-unit quantum. FCFS lets P1 finish its burst.",
      ],
    },
    {
      id: "o7",
      prompt:
        "Use the same jobs P1 (0, 5), P2 (1, 3), P3 (2, 1). In RR, boundary arrivals join before the interrupted job goes to the back. What changes for P2 when the quantum drops from 4 to 1?",
      options: [
        "Response falls from 3 to 0, and both completion and waiting fall by 3",
        "Response stays at 1, completion stays at 7, and waiting stays at 3",
        "Response falls from 3 to 0, but completion stays at 7 and waiting at 3",
        "Response falls from 3 to 0 because P2 moves to the front every time it is preempted",
      ],
      answer: 2,
      explanation:
        "A shorter quantum can improve first response without improving all metrics.",
      feedback: [
        "P2 gets its first turn sooner but returns to the queue twice. Its final CPU unit still ends at 7.",
        "At q=1, P2 arrives at 1 and starts at 1, so response is 1 − 1 = 0. At q=4 it first starts at 4.",
        "At q=4 P2 runs 4–7. At q=1 it runs 1–2, 4–5 and 6–7. Both finish at 7, so waiting is 7 − 1 − 3 = 3.",
        "New arrivals at a boundary enter before the interrupted task. A preempted task goes to the back, not the front.",
      ],
    },
  ],
  exercises: [
    {
      level: "Understand",
      prompt: "Which statement correctly separates user mode from kernel mode?",
      options: [
        "User mode can configure devices directly; kernel mode cannot",
        "Both modes have identical privileges but different names",
        "Kernel mode is slower because it has no access to memory",
        "User mode runs applications with limited privilege; kernel mode performs protected operations",
      ],
      answer: 3,
      feedback: [
        "Device configuration is exactly what user mode must not do directly.",
        "The names describe different privilege levels enforced by the processor.",
        "Kernel mode has more access, not less, and speed is not the defining difference.",
        "Correct. The processor enforces the boundary, and system calls cross it deliberately.",
      ],
    },
    {
      level: "Apply",
      prompt:
        "You run three compute-heavy jobs and one video call on a four-core machine. The call stutters. What should you check first?",
      options: [
        "Whether the scheduler is giving the call CPU time and whether all cores are saturated",
        "Whether the monitor is plugged in",
        "Whether the file system is journaled",
        "Whether the kernel was compiled with optimization",
      ],
      answer: 0,
      feedback: [
        "Correct. Saturation and scheduling policy are the plausible causes on a busy machine.",
        "The display connection does not explain audio or video stutter under CPU load.",
        "Journaling affects crash recovery, not real-time scheduling.",
        "Compilation flags are irrelevant to a running kernel's scheduling decision.",
      ],
    },
    {
      level: "Reason",
      prompt:
        "A machine slows down over several days and a reboot fixes it temporarily. Which explanation is most consistent?",
      options: [
        "The CPU is permanently broken",
        "A process is leaking memory or a driver is degrading, and the reboot clears that state",
        "The keyboard layout changed",
        "The disk has become read-only",
      ],
      answer: 1,
      feedback: [
        "Permanent hardware failure would not improve after a reboot.",
        "Correct. A temporary fix from rebooting points to accumulated runtime state.",
        "Keyboard layout has no effect on system-wide performance.",
        "A read-only disk produces errors, not a gradual slowdown that a reboot reverses.",
      ],
    },
    {"id": "rr-q2-calculation", "level": "Explain", "requireAttempt": true, "prompt": "Round Robin calculation (q = 2). P1 arrives at 0 and needs 5 CPU units; P2 arrives at 1 and needs 3; P3 arrives at 2 and needs 1. Admit arrivals at each boundary before requeuing the interrupted task. Write the full timeline with start and end times. Calculate completion, waiting, turnaround and response for each process before submitting.", "hints": ["At t=2, decide where P3 joins relative to the interrupted P1.", "Keep a running list of each task’s remaining CPU burst. A task can finish before its time quantum expires.", "Track the first and last run separately. Subtract arrival from completion for turnaround, then subtract CPU burst for waiting."], "reference": "Timeline: P1 [0–2], P2 [2–4], P3 [4–5], P1 [5–7], P2 [7–8], P1 [8–9]. At t=2 the ready queue is P2, P3, P1. At t=4 P2 rejoins behind P3 and P1. P3 finishes after one unit, P1 uses two more, P2 finishes its final unit, and P1 completes at 9.\n\nP1: completion 9; turnaround 9 − 0 = 9; waiting 9 − 5 = 4; response 0 − 0 = 0.\n\nP2: completion 8; turnaround 8 − 1 = 7; waiting 7 − 3 = 4; response 2 − 1 = 1.\n\nP3: completion 5; turnaround 5 − 2 = 3; waiting 3 − 1 = 2; response 4 − 2 = 2.\n\nResponse ends at the first run, waiting adds every ready interval, and turnaround spans the whole lifetime after arrival. With no I/O blocking here, turnaround equals waiting plus CPU burst.", "pitfalls": ["Do not requeue P1 before P3 arrives at t=2; the boundary rule admits P3 first.", "Do not make P3 occupy two units. Its CPU burst ends after one.", "Do not use the first start time as the response, or count only the first wait for a task with several turns."]},
  ],
  practice: {
    label: "WINDOWS / 实践指导",
    intro:
      "Open Task Manager, sort by memory, then by disk. Write down the top three processes and one number for each resource. After ten minutes, repeat the measurement and compare the trend instead of a single snapshot.",
  },
};

const linuxCommandLine: Lesson = {
  id: "linux-command-line",
  number: 6,
  title: "Linux and the Command Line",
  zh: "Linux 与命令行",
  description:
    "Use paths, permissions and pipes to inspect a system safely, one command at a time.",
  minutes: 65,
  available: true,
  introducedIn: 2,
  category: "Linux 与命令行",
  brief: {
    prerequisites: [
      "You can explain what a process and a file system are (Lesson 5).",
      "You have opened a terminal at least once, even if you only typed a command someone gave you.",
      "No Linux installation is required. The lab runs in the browser against a simulated file system.",
    ],
    technicalGoals: [
      "Read a prompt and determine your current directory before running a command.",
      "Resolve absolute and relative paths, including . and .., without guessing.",
      "Decode rwx permissions from ls -l and choose a safer mode than 777.",
      "Compose commands with pipes and redirection and explain where each stream goes.",
    ],
    englishGoals: [
      "Use directory, path and permission precisely instead of pointing at icons.",
      "Read error messages such as 'No such file or directory' as evidence about the path.",
      "Describe a procedure with before, after and unless.",
    ],
    completion:
      "完成标准：在模拟终端中创建目录、写入文件、读取内容并修改权限，同时用英文解释每条命令的三个部分：命令、选项、参数。",
  },
  objectives: [
    "Explain the difference between a terminal and a shell.",
    "Navigate a file system with absolute and relative paths.",
    "Use chmod to remove permissions that are not needed.",
  ],
  sections: [
    {
      id: "lin-case-study",
      title: "The server has no desktop",
      text: "A teammate sends a message: 'Run these three commands on the server, it will fix the deploy.' The first line is sudo rm -rf /var/app/cache/*. You have never seen this server. You do not know which directory you are in, whether the path exists, or what the commands will delete.\n\nOn a graphical desktop, the file manager shows where you are. On a server, the prompt and the output are the interface. The first three commands you should learn are not the powerful ones. They are pwd, ls and cd, because they answer 'where am I', 'what is here' and 'how do I move' before anything changes.\n\nThis lesson teaches the command line as a language with a small grammar: a command, its options and its arguments, reading from standard input and writing to standard output. Once the grammar is clear, unfamiliar commands become readable instead of magical.",
    },
    {
      id: "lin-shell",
      title: "Terminal, shell and the prompt",
      text: "A terminal is the window that displays text and sends your keystrokes. A shell is the program inside it that reads a command, expands it and asks the kernel to run it. Bash and zsh are common shells. The distinction matters when a command works in one shell and fails in another.\n\nThe prompt is a status line, not decoration. A typical prompt looks like student@server:~$. The part before @ is the user, the part after it is the host, the colon separates the current directory, and the final character often signals privilege: $ for a normal user and # for root. Copying a command without reading the prompt is how people run dangerous commands in the wrong place.\n\nA command line has three parts. The command is the program, options modify its behavior and usually start with a dash, and arguments name what it operates on. In ls -l /var/log, ls is the command, -l is an option, and /var/log is an argument. Commands are case-sensitive, and a command that is not found is usually a PATH problem, not a typo in the file.",
    },
    {
      id: "lin-paths",
      title: "Paths are addresses for files",
      text: "The file system is a tree that starts at the root, written as /. Your home directory is usually /home/student and is abbreviated as ~. An absolute path starts at the root, such as /etc/ssh/sshd_config. A relative path starts from your current directory, such as ../logs/app.log. The single dot means the current directory and two dots mean its parent.\n\nPath resolution is literal. If you are in /home/student and run cat notes.txt, the shell looks for /home/student/notes.txt. If you are in /var/log, the same command looks somewhere else and fails with 'No such file or directory'. The error is evidence about the resolved path, not proof that the file never existed.\n\nSpaces and special characters need quoting, because the shell splits arguments on spaces. A path with a space must be written as 'my notes.txt' or escaped. This is why a file that seems to exist can be invisible to a command: the shell passed a different argument than you intended.",
    },
    {
      id: "lin-files",
      title: "Inspecting and changing files safely",
      text: "ls lists names, ls -l adds permissions, owner, size and time, and ls -a includes hidden files whose names start with a dot. file reports the detected type, which may differ from the extension. These commands only read; they are safe to run while you build a mental map of a directory.\n\nmkdir creates a directory and mkdir -p creates missing parents. cp copies, mv moves or renames, and rm removes. These commands overwrite or delete without a recycle bin, so the safe habit is to list the target first and to quote paths that contain spaces. rm -rf removes a directory tree recursively and forcefully; it does not ask for confirmation.\n\nRedirection and pipes turn single commands into procedures. The greater-than sign writes standard output to a file and destroys the old contents; two greater-than signs append. The vertical bar sends one command's output into another command's input. echo hello > notes.txt followed by cat notes.txt is a complete, testable data flow.",
    },
    {
      id: "lin-permissions",
      title: "Permissions are a safety system",
      text: "Every file has an owner, a group and a permission set for three audiences: user, group and other. The letters r, w and x mean read, write and execute. In ls -l, the first character is the type, and the next nine characters are three groups of three permissions. A line beginning with -rw-r--r-- describes a regular file that the owner can read and write, while everyone else can only read.\n\nNumeric modes are shorthand. Each permission has a value: read is 4, write is 2 and execute is 1. Adding them gives one digit per audience, so 644 means rw-r--r-- and 600 means rw-------. chmod changes these bits. The execute bit is required for a script to run as a program, which is why copying a script can appear to break it.\n\n777 grants read, write and execute to everyone. It is popular because it makes errors disappear, and it is a bad default because it removes the protection that permissions exist to provide. Prefer the least privilege that still works: 600 for private files, 644 for shared readable files, 755 for directories and executables that must be public. Changing owner requires root, so sudo chown should be a deliberate act, not a reflex.",
    },
    {
      id: "lin-pipes",
      title: "Compose small tools",
      text: "Unix tools are small on purpose. grep filters lines, wc counts them, sort orders them, uniq removes adjacent duplicates and head shows the first few. None of them tries to do everything. A pipeline connects them: cat access.log | grep 500 | wc -l counts server errors without writing a program.\n\nStreams have numbers. Standard input is 0, standard output is 1 and standard error is 2. The greater-than sign redirects output, two greater-than signs append, and 2> redirects errors. A common mistake is to redirect output and still see errors on the screen, because errors travel on a different stream. Redirecting both requires 2>&1, and the order of redirections matters.\n\nExit status reports success. A command that finishes normally returns 0; a failure returns a nonzero value, available as $?. In a pipeline, the status usually reflects the last command unless the shell is configured with pipefail. This is why a pipeline can look successful while an earlier command failed.",
    },
    {
      id: "lin-safety",
      title: "Read before you run",
      text: "Powerful commands are not evil, but they are unforgiving. rm -rf deletes recursively without confirmation. A wildcard in the wrong directory expands to more than you expected. Piping a downloaded script into a shell executes code you have not read, with your permissions. chmod 777 removes a boundary that may be the only thing protecting a file.\n\nThe safe procedure is short. Run pwd to confirm location. Run ls on the target. Read the command from left to right and identify every argument. Prefer a dry run or a copy first. Keep backups of anything you cannot recreate. When a command comes from the internet, read it before running it, and never paste a sudo command you do not understand.\n\nErrors are information. 'Permission denied' means the permission bits or ownership blocked you, not that the file is missing. 'No such file or directory' means the resolved path does not exist, which may be a path or a working-directory problem. 'Command not found' means the shell could not find the program in PATH. Each message points at a different layer of the system.",
    },
    {
      id: "lin-summary",
      title: "From commands to systems",
      text: "You can now read a prompt, resolve a path, inspect a directory, change permissions deliberately and connect tools with pipes. Those skills transfer directly to servers, containers, CI logs and remote shells, where the graphical interface is often unavailable.\n\nNext comes process control, remote access and scripting: ps, kill, ssh and a first shell script. The browser lab in this lesson is a safe place to practise the grammar before you touch a real machine.",
    },
  ],
  vocabulary: [
    {
      word: "shell",
      zh: "命令行外壳",
      definition:
        "A program that reads commands, expands them and asks the operating system to run them.",
      example: "Bash and zsh are two common shells.",
    },
    {
      word: "terminal",
      zh: "终端",
      definition:
        "A text interface that sends keystrokes to a shell and displays its output.",
      example: "The terminal shows the prompt and the output of each command.",
    },
    {
      word: "prompt",
      zh: "命令提示符",
      definition:
        "The text a shell prints to show it is ready and to display context such as user and directory.",
      example: "A prompt ending in # usually means you are root.",
    },
    {
      word: "directory",
      zh: "目录",
      definition:
        "A file system object that maps names to files and other directories.",
      example: "The /etc directory contains system configuration files.",
    },
    {
      word: "absolute path",
      zh: "绝对路径",
      definition:
        "A path that starts at the root of the file system and does not depend on the current directory.",
      example: "/var/log/syslog is an absolute path.",
    },
    {
      word: "relative path",
      zh: "相对路径",
      definition:
        "A path interpreted from the current working directory rather than from the root.",
      example: "../notes.txt is a relative path.",
    },
    {
      word: "permission",
      zh: "权限",
      definition:
        "A rule that allows or denies reading, writing or executing a file for a user, group or others.",
      example:
        "chmod 600 changes the permission bits so group and other lose read access.",
    },
    {
      word: "pipe",
      zh: "管道",
      definition:
        "A connection that sends the output of one command into the input of another.",
      example: "The pipe in cat log | wc -l sends the file into the counter.",
    },
    {
      word: "redirection",
      zh: "重定向",
      definition:
        "Sending a command's input or output to a file or another stream instead of the terminal.",
      example: "Redirection with > replaces the file contents.",
    },
  ],
  labs: ["terminal"],
  commands: [
    {
      command: "pwd; ls -la; cd ~",
      explanation:
        "先确认位置、再列出全部文件（含隐藏文件）、最后回到主目录。三条命令都只读，适合作为登录后的第一步。",
    },
    {
      command: "mkdir -p ~/notes && echo hello > ~/notes/today.txt && cat ~/notes/today.txt",
      explanation:
        "创建目录、写入一行内容并读回验证。注意 > 会覆盖原内容，>> 才是追加。",
    },
    {
      command: "ls -l ~/notes/today.txt; chmod 600 ~/notes/today.txt; ls -l ~/notes/today.txt",
      explanation:
        "先用 ls -l 读取权限位，再用 chmod 600 去掉组和其他人的读写权限，最后复查确认变化。",
    },
  ],
  quiz: [
    {
      id: "l1",
      prompt: "What does the shell do when you type a command?",
      options: [
        "It compiles the command into machine code and runs it on the CPU directly",
        "It parses and expands the command, then asks the operating system to execute a program",
        "It sends the command to the terminal emulator for execution",
        "It stores the command in the file system",
      ],
      answer: 1,
      explanation:
        "The shell interprets the line, expands paths and variables, then requests execution through the operating system.",
    },
    {
      id: "l2",
      prompt:
        "You are in /home/student and run cat notes.txt. Which file is read?",
      options: [
        "/notes.txt",
        "/home/notes.txt",
        "/home/student/notes.txt",
        "Whichever notes.txt the shell finds first in PATH",
      ],
      answer: 2,
      explanation:
        "A relative path is resolved from the current working directory, so notes.txt means /home/student/notes.txt.",
    },
    {
      id: "l3",
      prompt: "What does chmod 640 allow?",
      options: [
        "Owner reads and writes; group reads; others have no access",
        "Everyone reads and writes",
        "Owner executes only; others read and write",
        "Owner reads only; group writes; others execute",
      ],
      answer: 0,
      explanation:
        "6 is read plus write for the owner, 4 is read for the group, and 0 gives others no permissions.",
    },
    {
      id: "l4",
      prompt: "What does the pipe in cat access.log | grep 500 do?",
      options: [
        "Writes the grep output into access.log",
        "Runs both commands at the same time on different CPUs",
        "Sends the output of cat into the input of grep",
        "Deletes lines containing 500",
      ],
      answer: 2,
      explanation:
        "A pipe connects standard output of the left command to standard input of the right command.",
    },
    {
      id: "l5",
      prompt:
        "A command prints 'Permission denied'. What should you check first?",
      options: [
        "Whether the file exists at all",
        "Whether the permission bits and owner allow the operation",
        "Whether the terminal window is maximized",
        "Whether the shell is bash or zsh",
      ],
      answer: 1,
      explanation:
        "Permission denied means the path resolved but the access check failed, so inspect permissions and ownership.",
    },
  ],
  exercises: [
    {
      level: "Understand",
      prompt: "Which part of ls -l /var/log is the argument?",
      options: ["ls", "-l", "/var/log", "The whole line"],
      answer: 2,
      feedback: [
        "ls is the command being run.",
        "-l is an option that changes the output format.",
        "Correct. The path names what the command operates on.",
        "The whole line is a command line, not a single argument.",
      ],
    },
    {
      level: "Apply",
      prompt:
        "You want to add a line to an existing file without deleting its contents. Which operator should you use?",
      options: [">", ">>", "|", "2>"],
      answer: 1,
      feedback: [
        "A single > truncates the file before writing.",
        "Correct. >> appends to the existing content.",
        "A pipe sends output to another command, not to a file.",
        "2> redirects standard error, not normal output.",
      ],
    },
    {
      level: "Reason",
      prompt:
        "A teammate suggests chmod 777 to fix an access error. Why is that a poor default?",
      options: [
        "It makes the file read-only",
        "It only affects the owner",
        "It grants write and execute to everyone, removing the protection permissions provide",
        "It deletes the file before changing permissions",
      ],
      answer: 2,
      feedback: [
        "777 grants more access, not less.",
        "777 changes permissions for all three audiences, not only the owner.",
        "Correct. The error may disappear while the security problem grows.",
        "chmod changes metadata; it does not delete the file.",
      ],
    },
  ],
  practice: {
    label: "LINUX / 实践指导",
    intro:
      "Use WSL, a Linux virtual machine or any server you own. If you only have PowerShell, the browser lab is the safer first step: PowerShell aliases such as ls and cat exist, but flags and output differ from GNU tools. Never run a command you cannot explain.",
  },
};

export const foundationsLessons: Lesson[] = [
  howComputersWork,
  operatingSystemsBasics,
  linuxCommandLine,
];
