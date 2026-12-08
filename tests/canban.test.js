const { test, expect} = require('@playwright/test')

test('Страница отображает три колонки', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { name: 'Канбан-доска'})).toBeVisible();
    await expect(page.getByTestId('column-todo')).toBeVisible();
    await expect(page.getByTestId('column-in-progress')).toBeVisible();
    await expect(page.getByTestId('column-done')).toBeVisible();
})

test('Пустая доска: счётчики 0, пустые состояния видны', async ({page}) => {
    await page.addInitScript(() => localStorage.clear());
    await page.goto('/');
    await expect(page.getByTestId('empty-todo')).toBeVisible();
    await expect(page.getByTestId('empty-in-progress')).toBeVisible();
    await expect(page.getByTestId('empty-done')).toBeVisible();
    await expect(page.getByTestId('count-todo')).toHaveText(/0/);
    await expect(page.getByTestId('count-in-progress')).toHaveText(/0/);
    await expect(page.getByTestId('count-done')).toHaveText(/0/);

    await expect(page.getByTestId('card')).toHaveCount(0);
})

test('Создание карточки с заголовком, описанием и приоритетом', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click()
    await expect(page.getByTestId('card-dialog')).toBeVisible();
    await page.getByTestId('card-title-input').fill('Написать тесты');
    await page.getByTestId('card-description-input').fill('E2E');
    await page.getByTestId('card-priority-input').selectOption('high');
    await page.getByTestId('save-btn').click();

    await expect(page.getByTestId('card-dialog')).not.toBeVisible();
    await expect(page.getByTestId('cards-todo').getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('card-title')).toHaveText(/Написать тесты/);
    await expect(page.getByTestId('card-description')).toHaveText(/E2E/);
    await expect(page.getByTestId('card-priority')).toHaveText(/Высокий/);
    await expect(page.getByTestId('count-todo')).toHaveText('1');
    await expect(page.getByTestId('count-in-progress')).toHaveText('0');
    await expect(page.getByTestId('count-done')).toHaveText('0');
})

test('Валидация: пустой заголовок не создаёт карточку', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill(' ');
    await page.getByTestId('card-description-input').fill('Описание');
    await page.getByTestId('save-btn').click();

    await expect(page.getByTestId('card-error')).toBeVisible();
    await expect(page.getByTestId('card-error')).toHaveText(/Заголовок обязателен/);
    await expect(page.getByTestId('card')).toHaveCount(0);
    await expect(page.getByTestId('card-dialog')).toBeVisible();
})

test('Отмена не создаёт карточку', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click()
    await page.getByTestId('card-title-input').fill('Черновик');
    await page.getByTestId('cancel-btn').click();

    await expect(page.getByTestId('card-dialog')).not.toBeVisible();
    await expect(page.getByTestId('card')).toHaveCount(0);

    await page.getByTestId('add-card-btn').click();
    await expect(page.getByTestId('card-title-input')).toHaveValue('');
})

test('Редактирование карточки', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Старый заголовок');
    await page.getByTestId('card-priority-input').selectOption('low');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('edit-card').click();
    await expect(page.getByTestId('card-dialog')).toBeVisible();
    await expect(page.getByTestId('card-title-input')).toHaveValue('Старый заголовок');
    await page.getByTestId('card-title-input').fill('Новый заголовок')
    await page.getByTestId('card-priority-input').selectOption('high')
    await page.getByTestId('save-btn').click();
    
    await expect(page.getByTestId('card-title')).toHaveText(/Новый заголовок/)
    await expect(page.getByTestId('card-priority')).toHaveText(/Высокий/);
    await expect(page.getByTestId('card')).toHaveCount(1);
})

test('Удаление карточки', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Первая');
    await page.getByTestId('save-btn').click();
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Вторая');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('card').filter({ hasText: 'Первая' }).getByTestId('delete-card').click();

    await expect(page.getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('card-title')).toHaveText(/Вторая/);
    await expect(page.getByTestId('count-todo')).toHaveText('1');
})

test('Кнопка "Очистить всё"', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Первая');
    await page.getByTestId('save-btn').click();
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Вторая');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('move-next').first().click();

    await page.getByTestId('clear-all').click();

    await expect(page.getByTestId('card')).toHaveCount(0);
    await expect(page.getByTestId('count-todo')).toHaveText('0');
    await expect(page.getByTestId('count-in-progress')).toHaveText('0');
    await expect(page.getByTestId('count-done')).toHaveText('0');
    await expect(page.getByTestId('empty-todo')).toBeVisible();
    await expect(page.getByTestId('empty-in-progress')).toBeVisible();
    await expect(page.getByTestId('empty-done')).toBeVisible();
})

test('Кнопка "→" двигает карточку вперёд', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Задача');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('card').getByTestId('move-next').click();

    await expect(page.getByTestId('cards-in-progress').getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('cards-todo').getByTestId('card')).toHaveCount(0);
    await expect(page.getByTestId('count-todo')).toHaveText('0');
    await expect(page.getByTestId('count-in-progress')).toHaveText('1');
    await expect(page.getByTestId('count-done')).toHaveText('0');
})

test('Кнопка "←" двигает карточку назад', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Задача');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('card').getByTestId('move-next').click();
    await page.getByTestId('card').getByTestId('move-next').click();
    
    await expect(page.getByTestId('cards-done').getByTestId('card')).toHaveCount(1);

    await page.getByTestId('cards-done').getByTestId('move-prev').click()
    await expect(page.getByTestId('cards-in-progress').getByTestId('card')).toHaveCount(1);

    await expect(page.getByTestId('count-in-progress')).toHaveText('1');
    await expect(page.getByTestId('count-done')).toHaveText('0');
})

test('На границах колонок кнопки перемещения скрыты', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Задача');
    await page.getByTestId('save-btn').click();

    await expect(page.getByTestId('cards-todo').getByTestId('move-prev')).toHaveCount(0);
    await expect(page.getByTestId('cards-todo').getByTestId('move-next')).toHaveCount(1);

    await page.getByTestId('move-next').click()

    await expect(page.getByTestId('cards-in-progress').getByTestId('move-prev')).toHaveCount(1);
    await expect(page.getByTestId('cards-in-progress').getByTestId('move-next')).toHaveCount(1);

    await page.getByTestId('move-next').click()

    await expect(page.getByTestId('cards-done').getByTestId('move-next')).toHaveCount(0);
    await expect(page.getByTestId('cards-done').getByTestId('move-prev')).toHaveCount(1);
})

test('Поиск по заголовку и описанию', async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Купить хлеб');
    await page.getByTestId('card-description-input').fill('Продукты')
    await page.getByTestId('save-btn').click();

    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Написать отчёт');
    await page.getByTestId('card-description-input').fill('Для работы')
    await page.getByTestId('save-btn').click();

    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Позвонить маме');
    await page.getByTestId('save-btn').click();

    await page.getByTestId('search').fill('хлеб')
    await expect(page.getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('card-title')).toHaveText(/Купить хлеб/)
    
    await page.getByTestId('search').fill('')
    await page.getByTestId('search').fill('работы')
    await expect(page.getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('card-title')).toHaveText(/Написать отчёт/)
    
    await page.getByTestId('search').fill('')
    await expect(page.getByTestId('card')).toHaveCount(3);
})

test('Фильтр по приоритету', async ({page}) => {
    await page.goto('/');
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Первая');
    await page.getByTestId('card-priority-input').selectOption('high')
    await page.getByTestId('save-btn').click();

    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Вторая');
    await page.getByTestId('card-priority-input').selectOption('medium')
    await page.getByTestId('save-btn').click();
    
    await page.getByTestId('add-card-btn').click();
    await page.getByTestId('card-title-input').fill('Третья');
    await page.getByTestId('card-priority-input').selectOption('low')
    await page.getByTestId('save-btn').click();

    await page.getByTestId('filter-priority').selectOption('high');
    await expect(page.getByTestId('cards-todo').getByTestId('card')).toHaveCount(1);
    await expect(page.getByTestId('card-priority')).toHaveText(/Высокий/)

    await page.getByTestId('filter-priority').selectOption('')
    await expect(page.getByTestId('card')).toHaveCount(3);
})