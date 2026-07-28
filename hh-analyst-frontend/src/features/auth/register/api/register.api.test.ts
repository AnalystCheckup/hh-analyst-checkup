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
  it('отправляет ФИО в формате backend', async () => {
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

  it('отправляет null, если отчество не указано', async () => {
    let requestBody: unknown

    server.use(
      http.post(COMPLETE_PROFILE_URL, async ({ request }) => {
        requestBody = await request.json()

        return new HttpResponse(null, { status: 200 })
      }),
    )

    await completeRegister({ name: 'Иван', surname: 'Иванов', middleName: null })

    expect(requestBody).toEqual({
      firstName: 'Иван',
      lastName: 'Иванов',
      middleName: null,
    })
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
