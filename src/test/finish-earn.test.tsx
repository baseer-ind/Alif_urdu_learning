import {render,cleanup} from '@testing-library/react';
import {afterEach,expect,it,vi} from 'vitest';
import {ProgressProvider} from '@/lib/progress';
import {Finished} from '@/components/alif/review-session';

afterEach(cleanup);
// The reward is saved when the finish screen appears, so leaving before tapping Continue keeps it.
it('earns once when the finish screen appears, without a tap', () => {
  const earn = vi.fn(), done = vi.fn();
  const {rerender} = render(<ProgressProvider><Finished title="Done" action="Continue" earn={earn} onDone={done}/></ProgressProvider>);
  rerender(<ProgressProvider><Finished title="Done" action="Continue" earn={earn} onDone={done}/></ProgressProvider>);
  expect(earn).toHaveBeenCalledTimes(1);
  expect(done).not.toHaveBeenCalled();
});
