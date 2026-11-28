import { defaultOsProcesses, simulate } from "../../lib/os-sim";
import { Lab } from "../labs/labs";
import { SchedulerTimeline } from "../labs/scheduler-timeline";
import { AnnotatedText } from "./annotated-text";

const example = simulate(defaultOsProcesses(), "fcfs").timeline;

export function SchedulerWorkshop() {
  return (
    <div className="scheduler-workshop">
      <SchedulerTimeline slices={example} label="FCFS worked example" />
      <p lang="en">
        <AnnotatedText text="P1 (Build) runs from 0 to 5. P2 (Video call) arrives at 1 and joins the ready queue. It first runs at 5 and completes at 8. P3 (Indexer) arrives at 2 but cannot run until 8. This is the convoy effect: a long job makes shorter jobs wait behind it." />
      </p>
      <dl className="scheduler-metrics" lang="en">
        <div>
          <dt>
            <AnnotatedText text="Waiting time" />
          </dt>
          <dd>Time spent ready but off the CPU. P2 waits 5 − 1 = 4 units.</dd>
        </div>
        <div>
          <dt>
            <AnnotatedText text="Turnaround time" />
          </dt>
          <dd>Completion minus arrival. P2 takes 8 − 1 = 7 units.</dd>
        </div>
        <div>
          <dt>
            <AnnotatedText text="Response time" />
          </dt>
          <dd>First run minus arrival. P2 responds after 5 − 1 = 4 units.</dd>
        </div>
      </dl>
      <p lang="en">
        <AnnotatedText text="In this model, with no I/O waits, waiting time is turnaround time minus CPU burst. With Round Robin, a process may wait again after it first runs, so response time and waiting time can differ." />
      </p>
      <p>
        <a href="/labs#lab-os">在互动实验中心打开调度实验</a>
      </p>
      <Lab id="os" />
      <h3 lang="en">Explain the difference</h3>
      <p lang="en">
        <AnnotatedText text="With q=1, P2 arrives and starts at t=1, so its response time is 1 − 1 = 0. It finishes at 7 after three separate turns. P3 finishes first at 4. With q=4, P2 starts at 4 and is first to finish at 7. P2 waits for three units in either run: 7 − 1 − 3 = 3. The shorter quantum changes when the waiting happens." />
      </p>
      <h3 lang="en">What should a scheduler optimize?</h3>
      <p lang="en">
        <AnnotatedText text="An interactive system values low response time: a video call should get a turn quickly. A batch system often values throughput, or completed jobs per unit time. All three jobs finish by time 9 in both lab runs, so the overall throughput is the same here. Compare waiting time and turnaround time too: one measures just time in the ready queue, while the other measures the entire interval from arrival to completion." />
      </p>
      <p lang="en">
        <AnnotatedText text="Fairness means ready tasks get a chance to run. Always choosing the shortest job can leave a long job waiting if short jobs keep arriving. Priority lets a system favor work such as audio playback, but lower-priority tasks still need service. Round Robin shares turns, but smaller quanta can cause more context switches. Real switches cost CPU time; this model ignores that cost, I/O blocking, priorities and multiple cores. The best trade-off depends on the workload." />
      </p>
      <details>
        <summary lang="en">
          Check your reasoning: can P2 start sooner and still finish later?
        </summary>
        <p lang="en">
          Yes. Starting sooner only lowers response time. If P2 spends enough
          time back in the ready queue, turnaround time can still increase. Try
          doubling P2’s CPU burst and compare both policies under that new
          workload.
        </p>
      </details>
    </div>
  );
}
