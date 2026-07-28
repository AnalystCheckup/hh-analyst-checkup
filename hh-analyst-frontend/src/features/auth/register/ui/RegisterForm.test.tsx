import { renderWithProviders, screen } from '@tests/render'

import { RegisterForm } from './RegisterForm'

function renderRegisterForm() {
  return renderWithProviders(<RegisterForm />)
}

describe('RegisterForm', () => {
  it('рендерится все корректно', () => {
    renderRegisterForm()

    expect(screen.getByText('Регистрация')).toBeInTheDocument()

    expect(screen.getByLabelText('Имя')).toBeInTheDocument()
    expect(screen.getByLabelText('Фамилия')).toBeInTheDocument()
    expect(screen.getByLabelText('Отчество')).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Нет отчества' })).not.toBeChecked()
    expect(screen.getByLabelText('Отчество')).toBeEnabled()

    expect(screen.getByRole('button', { name: 'Зарегистрироваться' })).toBeInTheDocument()
  })

  it('позволяет заполнить имя и фамилию', async () => {
    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон')
    await user.type(screen.getByLabelText('Отчество'), 'Сергеевич')

    expect(screen.getByLabelText('Фамилия')).toHaveValue('Сина')
    expect(screen.getByLabelText('Имя')).toHaveValue('Джон')
    expect(screen.getByLabelText('Отчество')).toHaveValue('Сергеевич')
  })

  it('отключает и очищает отчество по выбору «Нет отчества»', async () => {
    const { user } = renderRegisterForm()
    const middleNameInput = screen.getByLabelText('Отчество')

    await user.type(middleNameInput, 'Сергеевич')
    await user.click(screen.getByRole('checkbox', { name: 'Нет отчества' }))

    expect(middleNameInput).toBeDisabled()
    expect(middleNameInput).toHaveValue('')

    await user.click(screen.getByRole('checkbox', { name: 'Нет отчества' }))
    expect(middleNameInput).toBeEnabled()
  })

  it('показывает ошибку, если отправить пустую форму', async () => {
    const { user } = renderRegisterForm()

    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))
    expect(await screen.findByText('Заполните имя и фамилию')).toBeInTheDocument()
  })

  it('показывает ошибку, если имя или фамилия введены некорректно', async () => {
    const { user } = renderRegisterForm()

    await user.type(screen.getByLabelText('Фамилия'), 'Сина')
    await user.type(screen.getByLabelText('Имя'), 'Джон123')
    await user.click(screen.getByRole('button', { name: 'Зарегистрироваться' }))

    expect(
      await screen.findByText('Фамилия, имя и отчество должны содержать только буквы'),
    ).toBeInTheDocument()
  })
})
