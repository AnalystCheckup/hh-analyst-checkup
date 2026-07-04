import { server } from '@tests/msw/server'
import { http, HttpResponse } from 'msw'

import { candidateFixture } from '../testing/fixtures'

import { getCandidates } from './candidates'

describe('getCandidates', () => {
  it('преобразует отсутствующий результат отбора в PENDING', async () => {
    server.use(
      http.get('*/admin/dashboard/candidates', () =>
        HttpResponse.json([{ ...candidateFixture, selectionResult: null }]),
      ),
    )

    const candidates = await getCandidates()

    expect(candidates).toEqual([{ ...candidateFixture, selectionResult: 'PENDING' }])
  })
})
