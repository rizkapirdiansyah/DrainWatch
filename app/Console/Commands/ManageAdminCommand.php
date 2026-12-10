<?php

namespace App\Console\Commands;

use App\Models\User;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Str;

class ManageAdminCommand extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'drainwatch:manage-admin
                            {email? : Alamat email administrator}
                            {--password= : Kata sandi baru (opsional, jika kosong akan ditanyakan secara rahasia)}
                            {--lock : Kunci akun dengan hash acak aman sehingga login kata sandi dinonaktifkan}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'Kelola akun administrator DrainWatch secara aman tanpa eksposur plaintext';

    /**
     * Insecure default passwords that are strictly forbidden.
     */
    private const FORBIDDEN_PASSWORDS = [
        'password',
        'admin',
        'admin123',
        '12345678',
        'drainwatch',
        'drainwatch123',
    ];

    /**
     * Execute the console command.
     */
    public function handle(): int
    {
        $email = $this->argument('email') ?: $this->ask('Masukkan alamat email administrator');

        if (! filter_var($email, FILTER_VALIDATE_EMAIL)) {
            $this->error('Alamat email tidak valid.');
            return Command::FAILURE;
        }

        $user = User::where('email', $email)->first();

        if ($this->option('lock')) {
            $secureKey = Str::random(32);
            $passwordHash = Hash::make($secureKey);
            $this->warn("Akun [{$email}] telah dikunci dengan hash aman acak.");
        } else {
            $rawPassword = $this->option('password');

            if (! $rawPassword) {
                $rawPassword = $this->secret('Masukkan kata sandi baru (minimal 8 karakter)');

                while (! $rawPassword || strlen($rawPassword) < 8) {
                    $this->error('Kata sandi harus minimal 8 karakter.');
                    $rawPassword = $this->secret('Masukkan kata sandi baru (minimal 8 karakter)');
                }

                $confirmPassword = $this->secret('Konfirmasi kata sandi baru');
                if ($rawPassword !== $confirmPassword) {
                    $this->error('Konfirmasi kata sandi tidak cocok. Proses dibatalkan.');
                    return Command::FAILURE;
                }
            } elseif (strlen($rawPassword) < 8) {
                $this->error('Kata sandi harus minimal 8 karakter.');
                return Command::FAILURE;
            }

            if (in_array(strtolower($rawPassword), self::FORBIDDEN_PASSWORDS, true)) {
                $this->error('Kata sandi terlalu umum/tidak aman. Harap gunakan kata sandi yang lebih kuat.');
                return Command::FAILURE;
            }

            $passwordHash = Hash::make($rawPassword);
        }

        if (! $user) {
            $name = $this->ask('Masukkan nama administrator', 'Administrator DrainWatch');
            $user = new User();
            $user->name = $name;
            $user->email = $email;
            $user->email_verified_at = now();
        }

        $user->password = $passwordHash;
        $user->role = 'admin';
        $user->save();

        $this->info("Akun administrator [{$user->email}] berhasil dikonfigurasi dengan enkripsi standar industri.");

        return Command::SUCCESS;
    }
}
