import { UploadDropzone } from '../components/UploadDropzone';
import { DocumentList } from '../components/DocumentList';
import { Separator } from '@/components/ui/separator';
import { PageHeader } from '@/components/PageHeader';
import { FileText } from 'lucide-react';

export const UploadsPage = () => {
  return (
    <div className="max-w-6xl mx-auto">
      <PageHeader
        icon={FileText}
        title="Knowledge Base"
        description="Upload PDFs, websites, or YouTube links to add to your AI learning context."
      />

      <UploadDropzone />
      
      <div className="mt-8 md:mt-10">
        <h2 className="text-xl font-semibold tracking-tight mb-4">Your Resources</h2>
        <Separator className="mb-4 md:mb-6" />
        <DocumentList />
      </div>
    </div>
  );
};
