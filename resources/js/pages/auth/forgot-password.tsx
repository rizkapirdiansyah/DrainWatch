import { Form, Head } from '@inertiajs/react';
import InputError from '@/components/input-error';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { login } from '@/routes';
import { email } from '@/routes/password';

export default function ForgotPassword({ status }: { status?: string }) {
    return (
        <>
            <Head title="Lupa Kata Sandi - DrainWatch" />

            {status && (
                <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    {status}
                </div>
            )}

            <div className="space-y-5">
                <Form {...email.form()}>
                    {({ processing, errors }) => (
                        <>
                            <div className="grid gap-1.5">
                                <Label htmlFor="email">Alamat Email</Label>
                                <Input
                                    id="email"
                                    type="email"
                                    name="email"
                                    autoComplete="off"
                                    autoFocus
                                    placeholder="nama@email.com"
                                    className="h-10"
                                />
                                <InputError message={errors.email} />
                            </div>

                            <div className="mt-5">
                                <Button
                                    className="h-10 w-full font-semibold"
                                    loading={processing}
                                    loadingText="Mengirim Tautan..."
                                    data-test="email-password-reset-link-button"
                                >
                                    Kirim Tautan Atur Ulang Kata Sandi
                                </Button>
                            </div>
                        </>
                    )}
                </Form>

                <div className="border-t border-border pt-4 text-center text-sm text-muted-foreground">
                    Ingat kata sandi Anda?{' '}
                    <TextLink href={login()}>Kembali ke halaman masuk</TextLink>
                </div>
            </div>
        </>
    );
}

ForgotPassword.layout = {
    title: 'Lupa Kata Sandi',
    description:
        'Masukkan alamat email terdaftar untuk menerima tautan pemulihan kata sandi.',
};
