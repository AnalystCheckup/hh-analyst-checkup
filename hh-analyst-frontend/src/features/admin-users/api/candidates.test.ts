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
      ageFrom: 18,
      ageTo: 25,
    })

    const requestParams = new URL(requestUrl).searchParams

    expect(requestParams.getAll('status')).toEqual(['PASS'])
    expect(requestParams.getAll('sortBy')).toEqual(['TOTAL_SCORE'])
    expect(requestParams.getAll('sortDirection')).toEqual(['DESC'])
    expect(requestParams.getAll('ageFrom')).toEqual(['18'])
    expect(requestParams.getAll('ageTo')).toEqual(['25'])
  })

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
