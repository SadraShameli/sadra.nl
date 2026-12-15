import { type JobRequest, simulationJobs } from './simulationJobs';

self.addEventListener('message', ({ data }: MessageEvent<JobRequest>) => {
    switch (data.job) {
        case 'base': {
            self.postMessage(simulationJobs.base(data.input));
            break;
        }
        case 'batch': {
            self.postMessage(simulationJobs.batch(data.input));
            break;
        }
        case 'cashFlow': {
            self.postMessage(simulationJobs.cashFlow(data.input));
            break;
        }
        case 'live': {
            self.postMessage(simulationJobs.live(data.input));
            break;
        }
        case 'optimal': {
            self.postMessage(simulationJobs.optimal(data.input));
            break;
        }
        case 'sensitivity': {
            self.postMessage(simulationJobs.sensitivity(data.input));
            break;
        }
        case 'stress': {
            self.postMessage(simulationJobs.stress(data.input));
            break;
        }
    }
});
