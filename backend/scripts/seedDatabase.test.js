const { seed } = require('./seedDatabase');

function fixture() {
  const database = { connect: jest.fn(), disconnect: jest.fn() };
  const rows = [];
  const users = {
    exists: jest.fn(({ $or }) => rows.some(row =>
      row.username === $or[0].username || row.email === $or[1].email)),
    create: jest.fn(row => rows.push(row))
  };
  return { environment: 'development', uri: 'mongodb://127.0.0.1:27017/calmify_demo',
    database, users, rows };
}

test.each([
  {environment: 'production'}, {environment: undefined}, {uri: undefined},
  {uri: 'mongodb://localhost/real'}, {uri: 'mongodb://remote/calmify_demo'}
])('rejects unsafe settings before connecting %j', async overrides => {
  const setup = { ...fixture(), ...overrides };
  await expect(seed(setup)).rejects.toThrow(/local calmify_demo/);
  expect(setup.database.connect).not.toHaveBeenCalled();
});

test('repeat runs preserve unrelated users and create four demo roles only once', async () => {
  const setup = fixture();
  const original = { username: 'keep', email: 'keep@example.org' };
  setup.rows.push(original);
  await seed(setup);
  await seed(setup);
  expect(setup.rows[0]).toBe(original);
  expect(setup.users.create).toHaveBeenCalledTimes(4);
  expect(setup.rows.slice(1).map(u => u.role).sort()).toEqual(['admin','counselor','patient','peer']);
});

test('skips either email or username conflicts without replacing existing accounts', async () => {
  const setup = fixture();
  setup.rows.push({username:'test_peer'}, {email:'admin@calmify.com'});
  await seed(setup);
  expect(setup.users.create).toHaveBeenCalledTimes(2);
  expect(setup.rows.slice(2).map(u => u.role).sort()).toEqual(['counselor','patient']);
});

test('closes the connection after a failed write and propagates the error', async () => {
  const setup = fixture();
  setup.users.create.mockRejectedValueOnce(new Error('write failed'));
  await expect(seed(setup)).rejects.toThrow('write failed');
  expect(setup.database.disconnect).toHaveBeenCalledTimes(1);
});
