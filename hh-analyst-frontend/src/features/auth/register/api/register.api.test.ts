import { server } from '@tests/msw/server'
import { http, HttpResponse } from 'msw'

import {
  registerErrorFixture,
  registerFormValuesFixture,
  registerRequestFixture,
} from '../testing/fixtures'
import { completeRegisterErrorHandler } from '../testing/handlers'

import { completeRegister } from './register.api'

const COMPLETE_PROFILE_URL = '*/api/profile/complete'

describe('completeRegister', () => {
  it('отправляет имя и фамилию в формате backend', async () => {
    let requestBody: unknown

    server.use(
      http.post(COMPLETE_PROFILE_URL, async ({ request }) => {
        requestBody = await request.json()

        return new HttpResponse(null, { status: 200 })
      }),
    )

    await completeRegister(registerFormValuesFixture)

    expect(requestBody).toEqual(registerRequestFixture)
  })

  it('пробрасывает ошибку backend', async () => {
    server.use(completeRegisterErrorHandler)

    await expect(completeRegister(registerFormValuesFixture)).rejects.toMatchObject({
      response: {
        status: 400,
        data: registerErrorFixture,
      },
    })
  })
})
