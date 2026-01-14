import { RegisterUseCase, IUserRepository, User, UserRole, UserStatus, BusinessError } from '@/core';

describe('RegisterUseCase', () => {
  let registerUseCase: RegisterUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockPasswordHasher: { hash: jest.Mock };
  let mockIdGenerator: { generate: jest.Mock };

  beforeEach(() => {
    mockUserRepository = {
      findById: jest.fn(),
      findByEmail: jest.fn(),
      findAll: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      updateLastLogin: jest.fn(),
      existsByEmail: jest.fn(),
    };

    mockPasswordHasher = {
      hash: jest.fn(),
    };

    mockIdGenerator = {
      generate: jest.fn(),
    };

    registerUseCase = new RegisterUseCase(
      mockUserRepository,
      mockPasswordHasher,
      mockIdGenerator,
    );
  });

  it('should register a new user successfully', async () => {
    const userId = 'new-user-123';
    const hashedPassword = 'hashed_password';

    mockUserRepository.existsByEmail.mockResolvedValue(false);
    mockPasswordHasher.hash.mockResolvedValue(hashedPassword);
    mockIdGenerator.generate.mockReturnValue(userId);

    const createdUser: User = {
      id: userId,
      email: 'new@example.com',
      passwordHash: hashedPassword,
      name: 'New User',
      role: UserRole.USER,
      status: UserStatus.ACTIVE,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    mockUserRepository.create.mockResolvedValue(createdUser);

    const result = await registerUseCase.execute({
      email: 'new@example.com',
      password: 'Password123!',
      name: 'New User',
    });

    expect(result.isSuccess).toBe(true);
    if (result.isSuccess) {
      expect(result.value.id).toBe(userId);
      expect(result.value.email).toBe('new@example.com');
    }
  });

  it('should fail when email already exists', async () => {
    mockUserRepository.existsByEmail.mockResolvedValue(true);

    const result = await registerUseCase.execute({
      email: 'existing@example.com',
      password: 'Password123!',
      name: 'Existing User',
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error).toBeInstanceOf(BusinessError);
      expect(result.error.code).toBe('USER_ALREADY_EXISTS');
    }
  });
});
