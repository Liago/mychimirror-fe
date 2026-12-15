import type { CommentNode } from "@/lib/content";
import { getDict, type Locale } from "@/lib/i18n";

import CommentReplyAction from "./CommentReplyAction";
import CommentForm from "./CommentForm";

type CommentAuthorNode = CommentNode["author"]["node"];

type TreeNode = CommentNode & { children: TreeNode[] };

type Props = {
  comments: CommentNode[];
  postDatabaseId: number;
  postUri: string;
  lang: Locale;
};

function resolveAuthorName(node: CommentAuthorNode, fallback: string): string {
  return node.username || node.name || fallback;
}

function buildTree(comments: CommentNode[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  comments.forEach((c) => map.set(c.databaseId, { ...c, children: [] }));

  const roots: TreeNode[] = [];
  map.forEach((node) => {
    const parentId = node.parentDatabaseId;
    if (parentId && map.has(parentId)) {
      map.get(parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });
  return roots;
}

const CommentItem = ({
  node,
  depth,
  postDatabaseId,
  postUri,
  lang,
}: {
  node: TreeNode;
  depth: number;
  postDatabaseId: number;
  postUri: string;
  lang: Locale;
}) => {
  return (
    // Su mobile i rientri oltre il secondo livello stringerebbero troppo il testo
    <li className={`mt-8 ${depth > 0 && depth < 3 ? "pl-5 md:pl-8" : ""}`}>
      <h3 className="font-bold">
        {resolveAuthorName(node.author.node, getDict(lang).post.anonymous)}
      </h3>
      <div
        className="wp-content mt-1 [&>:last-child]:mb-0"
        dangerouslySetInnerHTML={{ __html: node.content }}
      />
      <CommentReplyAction
        postDatabaseId={postDatabaseId}
        postUri={postUri}
        parentId={node.id}
      />
      {node.children.length > 0 && (
        <ul>
          {node.children.map((child) => (
            <CommentItem
              key={child.id}
              node={child}
              depth={depth + 1}
              postDatabaseId={postDatabaseId}
              postUri={postUri}
              lang={lang}
            />
          ))}
        </ul>
      )}
    </li>
  );
};

const Comments = ({ comments, postDatabaseId, postUri, lang }: Props) => {
  const tree = buildTree(comments);
  const t = getDict(lang).post;

  return (
    <section id="comments" className="mt-16">
      {comments.length > 0 && (
        <>
          <h2 className="text-sottosezione">{t.comments}</h2>
          <ul>
            {tree.map((node) => (
              <CommentItem
                key={node.id}
                node={node}
                depth={0}
                postDatabaseId={postDatabaseId}
                postUri={postUri}
                lang={lang}
              />
            ))}
          </ul>
        </>
      )}
      <h2 className={`text-sottosezione ${comments.length ? "mt-16" : ""}`}>{t.leaveComment}</h2>
      <p className="mt-3 text-tenue">{t.emailNote}</p>
      <CommentForm postDatabaseId={postDatabaseId} postUri={postUri} />
    </section>
  );
};

export default Comments;
