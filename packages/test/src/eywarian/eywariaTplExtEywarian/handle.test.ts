import { describe, expect, it } from 'vitest';
import { eywariaTplExtEywarianDef } from '@eywaria-tpl-ext/eywarian';
import { createFakeTaskContext, createTestTask } from '@eywaria/eywarian-core/testing';

/** A task id is server-supplied, so the handler is exercised with hostile input too. */
const taskIds = ['task-42', '<script>alert(1)</script>', '../../etc/passwd'];

describe('eywariaTplExtEywarianDef.taskHandler.handle', () => {
  it.each(taskIds)('should acknowledge task %j by echoing its id back as text', async (id) => {
    const result = await eywariaTplExtEywarianDef.taskHandler?.handle(
      createTestTask({ id }),
      createFakeTaskContext(),
    );

    expect(result).toEqual({
      type: 'text',
      data: `eywaria-tpl-ext received task: ${id}`,
    });
  });
});
