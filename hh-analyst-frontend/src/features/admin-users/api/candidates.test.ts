import { server } from '@tests/msw/server'
import { http, HttpResponse } from 'msw'

import { candidateFixture } from '../testing/fixtures'

import { getCandidates } from './candidates'

describe('getCandidates', () => {
  it('передает параметры фильтрации и сортировки по одному разу', async () => {
    let requestUrl = ''

    server.use(
      http.get('*/admin/dashboard/candidates', ({ request }) => {
        requestUrl = request.url

        return HttpResponse.json([candidateFixture])
      }),
    )

    await getCandidates({
      status: 'PASS',
      sortBy: 'TOTAL_SCORE',
      sortDirection: 'DESC',
    })

    const requestParams = new URL(requestUrl).searchParams

    expect(requestParams.getAll('status')).toEqual(['PASS'])
    expect(requestParams.getAll('sortBy')).toEqual(['TOTAL_SCORE'])
    expect(requestParams.getAll('sortDirection')).toEqual(['DESC'])
  })

  it('преобразует отсутствующий результат отбора в NOT_SUBMITTED', async () => {
    server.use(
      http.get('*/admin/dashboard/candidates', () =>
        HttpResponse.json([{ ...candidateFixture, selectionResult: null }]),
      ),
    )

    const candidates = await getCandidates()

    expect(candidates).toEqual([{ ...candidateFixture, selectionResult: 'NOT_SUBMITTED' }])
  })
})
