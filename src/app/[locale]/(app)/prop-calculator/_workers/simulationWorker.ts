import { answerSimulation, type JobRequest } from './simulationJobs';

self.addEventListener('message', ({ data }: MessageEvent<JobRequest>) => {
    self.postMessage(answerSimulation(data));
});
