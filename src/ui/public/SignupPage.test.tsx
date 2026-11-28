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

async function fillSong(user: User, index: number, title: string, url: string) {
  await user.type(screen.getByLabelText(`Cançó ${index + 1}`), title);
  await user.type(screen.getAllByLabelText(/Link de YouTube/)[index], url);
}

const submit = (user: User) => user.click(screen.getByRole('button', { name: "APUNTA'NS" }));

describe('SignupPage', () => {
  it('no avisa de res fins que es clica Apunta\u2019ns', async () => {
    const { user } = setup();
    await user.type(screen.getByLabelText('Cançó 1'), 'Last Christmas');
    await user.type(screen.getByLabelText(/Link de YouTube/), 'no-és-un-link');
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(screen.queryByText(/no és un link de YouTube/)).not.toBeInTheDocument();
  });

  it('mostra errors i no guarda res si el formulari és buit', async () => {
    const { services, user } = setup();
    await submit(user);
    expect(screen.getByText(/per revisar/)).toBeInTheDocument();
    expect(screen.getByText(/Com et dius/)).toBeInTheDocument();
    expect(screen.getByText(/Digues almenys una cançó/)).toBeInTheDocument();
    expect(screen.getByText(/Necessitem 3 adjectius/)).toBeInTheDocument();
    expect(screen.getByLabelText(/NOM I COGNOMS/)).toHaveAttribute('aria-invalid', 'true');
    expect(services.registrations.items).toHaveLength(0);
  });

  it('guarda fins a 3 cançons amb el link de YouTube normalitzat', async () => {
    const { services, user } = setup();
    await fillBasics(user);
    await fillSong(user, 0, 'Fairytale of New York', 'https://youtu.be/j9jbdgZidu8');
    await user.click(screen.getByRole('button', { name: /Afegeix una altra cançó/ }));
    await fillSong(user, 1, 'Last Christmas', 'youtube.com/watch?v=exemple0001');
    await user.click(screen.getByRole('button', { name: /Afegeix una altra cançó/ }));
    await fillSong(user, 2, 'Feliz Navidad', 'https://www.youtube.com/shorts/exemple0002');
    expect(screen.queryByRole('button', { name: /Afegeix una altra cançó/ })).not.toBeInTheDocument();

    await submit(user);

    expect(await screen.findByRole('heading', { name: 'APUNTATS!' })).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(1);
    expect(services.registrations.items[0]).toMatchObject({
      name: 'Marta Puig',
      people: 3,
      songs: [
        { title: 'Fairytale of New York', youtubeUrl: 'https://www.youtube.com/watch?v=j9jbdgZidu8' },
        { title: 'Last Christmas', youtubeUrl: 'https://www.youtube.com/watch?v=exemple0001' },
        { title: 'Feliz Navidad', youtubeUrl: 'https://www.youtube.com/watch?v=exemple0002' },
      ],
      adjectives: ['ressacosa', 'cantaire', 'puntual'],
    });
  });

  it('el link de YouTube és obligatori', async () => {
    const { services, user } = setup();
    await fillBasics(user);
    await user.type(screen.getByLabelText('Cançó 1'), 'Last Christmas');
    await submit(user);
    expect(screen.getByText('Falta el link de YouTube.')).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(0);
  });

  it('els adjectius són obligatoris', async () => {
    const { services, user } = setup();
    await user.type(screen.getByLabelText(/NOM I COGNOMS/), 'Jordi Casals');
    await user.type(screen.getByLabelText(/MAIL DE CONTACTE/), 'jordi@exemple.cat');
    await user.click(screen.getByRole('radio', { name: '1' }));
    await fillSong(user, 0, 'Last Christmas', 'https://youtu.be/exemple0001');
    await user.type(screen.getByLabelText('Adjectiu 1'), 'cantaire');
    await submit(user);
    expect(screen.getByText(/Necessitem 3 adjectius/)).toBeInTheDocument();
    expect(services.registrations.items).toHaveLength(0);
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
    // Treure una cançó no és enviar: encara no s'ha de veure cap avís.
    expect(screen.queryByText(/per revisar/)).not.toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('ofereix de 1 a 6 persones i en guarda el valor', async () => {
    const { services, user } = setup();
    expect(screen.getAllByRole('radio').map((r) => r.closest('label')?.textContent)).toEqual(['1', '2', '3', '4', '5', '6']);
    await fillBasics(user);
    await user.click(screen.getByRole('radio', { name: '6' }));
    await fillSong(user, 0, 'Feliz Navidad', 'https://youtu.be/exemple0002');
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
