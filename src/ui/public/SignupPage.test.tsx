import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { createMemoryServices } from '../../adapters/memory';
import { ServicesProvider } from '../../app/services';
import { SignupPage } from './SignupPage';

function setup() {
  const services = createMemoryServices();
  render(
    <ServicesProvider services={services}>
      <SignupPage />
    </ServicesProvider>,
  );
  return { services, user: userEvent.setup() };
}

type User = ReturnType<typeof userEvent.setup>;

async function fillBasics(user: User) {
  await user.type(screen.getByLabelText(/NOM I COGNOMS/), 'Marta Puig');
  await user.type(screen.getByLabelText(/MAIL DE CONTACTE/), 'marta@exemple.cat');
  await user.click(screen.getByRole('radio', { name: '3' }));
  await user.type(screen.getByLabelText('Adjectiu 1'), 'ressacosa');
  await user.type(screen.getByLabelText('Adjectiu 2'), 'cantaire');
  await user.type(screen.getByLabelText('Adjectiu 3'), 'puntual');
}

const submit = (user: User) => user.click(screen.getByRole('button', { name: "APUNTA'NS" }));

describe('SignupPage', () => {
  it('mostra errors i no guarda res si el formulari és buit', async () => {
    const { services, user } = setup();
    await submit(user);
    expect(screen.getByText(/Com et dius/)).toBeInTheDocument();
    expect(screen.getByText(/Digues almenys una cançó/)).toBeInTheDocument();
    expect(screen.getByLabelText(/NOM I COGNOMS/)).toHaveAttribute('aria-invalid', 'true');
    expect(services.registrations.items).toHaveLength(0);
  });

  it('guarda fins a 3 cançons amb el link de YouTube normalitzat', async () => {
    const { services, user } = setup();
    await fillBasics(user);
    await user.type(screen.getByLabelText('Cançó 1'), 'Fairytale of New York');
    await user.type(screen.getByLabelText(/Link de YouTube/), 'https://youtu.be/j9jbdgZidu8');

    await user.click(screen.getByRole('button', { name: /Afegeix una altra cançó/ }));
    await user.type(screen.getByLabelText('Cançó 2'), 'Last Christmas');
    await user.click(screen.getByRole('button', { name: /Afegeix una altra cançó/ }));
    await user.type(screen.getByLabelText('Cançó 3'), 'Feliz Navidad');
    expect(screen.queryByRole('button', { name: /Afegeix una altra cançó/ })).not.toBeInTheDocument();

    await submit(user);

    expect(await screen.findByRole('heading', { name: 'APUNTATS!' })).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(1);
    expect(services.registrations.items[0]).toMatchObject({
      name: 'Marta Puig',
      people: 3,
      songs: [
        { title: 'Fairytale of New York', youtubeUrl: 'https://www.youtube.com/watch?v=j9jbdgZidu8' },
        { title: 'Last Christmas', youtubeUrl: '' },
        { title: 'Feliz Navidad', youtubeUrl: '' },
      ],
      adjectives: ['ressacosa', 'cantaire', 'puntual'],
    });
  });

  it('els adjectius són opcionals', async () => {
    const { services, user } = setup();
    await user.type(screen.getByLabelText(/NOM I COGNOMS/), 'Jordi Casals');
    await user.type(screen.getByLabelText(/MAIL DE CONTACTE/), 'jordi@exemple.cat');
    await user.click(screen.getByRole('radio', { name: '1' }));
    await user.type(screen.getByLabelText('Cançó 1'), 'Last Christmas');
    await submit(user);

    expect(await screen.findByRole('heading', { name: 'APUNTATS!' })).toBeInTheDocument();
    expect(services.registrations.items[0].adjectives).toEqual([]);
  });

  it('el nombre de persones és obligatori', async () => {
    const { services, user } = setup();
    await user.type(screen.getByLabelText(/NOM I COGNOMS/), 'Jordi Casals');
    await user.type(screen.getByLabelText(/MAIL DE CONTACTE/), 'jordi@exemple.cat');
    await user.type(screen.getByLabelText('Cançó 1'), 'Last Christmas');
    await submit(user);
    expect(screen.getByText(/Heu de ser entre/)).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(0);
  });

  it('avisa si el link no és de YouTube', async () => {
    const { services, user } = setup();
    await fillBasics(user);
    await user.type(screen.getByLabelText('Cançó 1'), 'Wonderwall');
    await user.type(screen.getByLabelText(/Link de YouTube/), 'https://vimeo.com/123');
    await submit(user);
    expect(screen.getByText(/no és un link de YouTube/)).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(0);
  });

  it('permet treure una cançó afegida', async () => {
    const { user } = setup();
    await user.click(screen.getByRole('button', { name: /Afegeix una altra cançó/ }));
    expect(screen.getByLabelText('Cançó 2')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Treu la cançó 2' }));
    expect(screen.queryByLabelText('Cançó 2')).not.toBeInTheDocument();
  });

  it('ofereix de 1 a 6 persones i en guarda el valor', async () => {
    const { services, user } = setup();
    expect(screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent)).toEqual(['1', '2', '3', '4', '5', '6']);
    await fillBasics(user);
    await user.click(screen.getByRole('radio', { name: '6' }));
    await user.type(screen.getByLabelText('Cançó 1'), 'Feliz Navidad');
    await submit(user);

    await waitFor(() => expect(services.registrations.items).toHaveLength(1));
    expect(services.registrations.items[0].people).toBe(6);
  });

  it('ignora en silenci els bots que omplen el camp trampa', async () => {
    const { services, user } = setup();
    await user.type(screen.getByLabelText('No omplis aquest camp'), 'http://spam.example');
    await submit(user);
    expect(await screen.findByRole('heading', { name: 'APUNTATS!' })).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(0);
  });
});
