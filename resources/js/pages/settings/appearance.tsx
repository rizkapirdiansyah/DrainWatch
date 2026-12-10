import { Head } from '@inertiajs/react';
import AppearanceTabs from '@/components/appearance-tabs';
import Heading from '@/components/heading';
import { edit as editAppearance } from '@/routes/appearance';

export default function Appearance() {
    return (
        <>
            <Head title="Preferensi Tampilan - DrainWatch" />

            <h1 className="sr-only">Preferensi Tampilan</h1>

            <div className="space-y-6">
                <Heading
                    variant="small"
                    title="Preferensi Tampilan"
                    description="Sesuaikan mode tema terang, gelap, atau mengikuti pengaturan sistem perangkat Anda"
                />
                <AppearanceTabs />
            </div>
        </>
    );
}

Appearance.layout = {
    breadcrumbs: [
        {
            title: 'Preferensi Tampilan',
            href: editAppearance(),
        },
    ],
};
