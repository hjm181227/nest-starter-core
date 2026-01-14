import { LoginUseCase, IUserRepository, User, UserRole, UserStatus, BusinessError } from '@/core';

describe('LoginUseCase', () => {
  let loginUseCase: LoginUseCase;
  let mockUserRepository: jest.Mocked<IUserRepository>;
  let mockPasswordHasher: { compare: jest.Mock };

  const mockUser: User = {
    id: 'user-123',
    email: 'test@example.com',
    passwordHash: 'hashed_password',
    name: 'Test User',
    role: UserRole.USER,
    status: UserStatus.ACTIVE,
    createdAt: new Date(),
    updatedAt: new Date(),
  };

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
      compare: jest.fn(),
    };

    loginUseCase = new LoginUseCase(mockUserRepository, mockPasswordHasher);
  });

  it('should login successfully with valid credentials', async () => {
    mockUserRepository.findByEmail.mockResolvedValue(mockUser);
    mockPasswordHasher.compare.mockResolvedValue(true);
    mockUserRepository.updateLastLogin.mockResolvedValue();

    const result = await loginUseCase.execute({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(result.isSuccess).toBe(true);
    if (result.isSuccess) {
      expect(result.value.userId).toBe(mockUser.id);
      expect(result.value.email).toBe(mockUser.email);
    }
    expect(mockUserRepository.updateLastLogin).toHaveBeenCalledWith(mockUser.id);
  });

  it('should fail with invalid email', async () => {
    mockUserRepository.findByEmail.mockResolvedValue(null);

    const result = await loginUseCase.execute({
      email: 'wrong@example.com',
      password: 'password123',
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error).toBeInstanceOf(BusinessError);
      expect(result.error.code).toBe('INVALID_CREDENTIALS');
    }
  });

  it('should fail with invalid password', async () => {
    mockUserRepository.findByEmail.mockResolvedValue(mockUser);
    mockPasswordHasher.compare.mockResolvedValue(false);

    const result = await loginUseCase.execute({
      email: 'test@example.com',
      password: 'wrong_password',
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error.code).toBe('INVALID_CREDENTIALS');
    }
  });

  it('should fail when user is inactive', async () => {
    const inactiveUser = { ...mockUser, status: UserStatus.INACTIVE };
    mockUserRepository.findByEmail.mockResolvedValue(inactiveUser);

    const result = await loginUseCase.execute({
      email: 'test@example.com',
      password: 'password123',
    });

    expect(result.isFailure).toBe(true);
    if (result.isFailure) {
      expect(result.error.code).toBe('UNAUTHORIZED');
    }
  });
});
