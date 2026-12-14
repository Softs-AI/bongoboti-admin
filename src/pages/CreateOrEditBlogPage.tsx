import AddOrEditBlog from '@/Components/BlogsComponents/AddOrEditBlog';
import { useParams } from 'react-router-dom';

const CreateOrEditBlogPage = ({ type }: { type: string }) => {
  const { id } = useParams();
  return (
    <div>
      <AddOrEditBlog key={id ?? "new"} type={type} blogId={id} />
    </div>
  );
};

export default CreateOrEditBlogPage;