import { Locator, Page } from '@playwright/test';
import { config } from '../support/config';

export class TodoPage {
  private readonly newTodo: Locator;
  readonly titles: Locator;
  readonly counter: Locator;

  constructor(private readonly page: Page) {
    this.newTodo = page.getByPlaceholder('What needs to be done?');
    this.titles = page.getByTestId('todo-title');
    this.counter = page.getByTestId('todo-count');
  }

  async open(): Promise<void> {
    await this.page.goto(config.urls.todomvc);
  }

  async add(text: string): Promise<void> {
    await this.newTodo.fill(text);
    await this.newTodo.press('Enter');
  }

  private row(text: string): Locator {
    return this.page.getByTestId('todo-item').filter({ hasText: text });
  }

  async complete(text: string): Promise<void> {
    await this.row(text).getByRole('checkbox').check();
  }

  async delete(text: string): Promise<void> {
    await this.row(text).hover();
    await this.row(text).getByRole('button', { name: 'Delete' }).click();
  }

  async filter(name: 'All' | 'Active' | 'Completed'): Promise<void> {
    await this.page.getByRole('link', { name }).click();
  }

  item(text: string): Locator {
    return this.row(text);
  }
}
