import { Form, Head } from '@inertiajs/react';
import TextLink from '@/components/text-link';
import { Button } from '@/components/ui/button';
import { logout } from '@/routes';
import { send } from '@/routes/verification';

export default function VerifyEmail({ status }: { status?: string }) {
    return (
        <>
            <Head title="Verifikasi Email - DrainWatch" />

            {status === 'verification-link-sent' && (
                <div className="mb-4 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-2.5 text-center text-sm font-medium text-emerald-700 dark:text-emerald-300">
                    Tautan verifikasi baru telah dikirim ke alamat email yang
                    Anda daftarkan.
                </div>
            )}

            <Form {...send.form()} className="space-y-5 text-center">
                {({ processing }) => (
                    <>
                        <Button
                            loading={processing}
                            loadingText="Mengirim Ulang..."
                            variant="default"
                            className="h-10 w-full font-semibold"
                        >
                            Kirim Ulang Email Verifikasi
                        </Button>

                        <div className="border-t border-border pt-4">
                            <TextLink
                                href={logout()}
                                className="mx-auto inline-block text-sm"
                            >
                                Keluar dari akun
                            </TextLink>
                        </div>
                    </>
                )}
            </Form>
        </>
    );
}

VerifyEmail.layout = {
    title: 'Verifikasi Alamat Email',
    description:
        'Silakan klik tautan verifikasi yang telah kami kirimkan ke kotak masuk email Anda.',
};
