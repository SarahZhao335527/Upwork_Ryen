import Link from "next/link";
import { usePathname } from "next/navigation";
import { useTranslations } from "next-intl";

const MainMenu = () => {
  const pathname = usePathname();
  const t = useTranslations('common')

  return (
    <ul className="ace-responsive-menu">
      <li className="megamenu_style dropitem">
        <Link className="list-item" href="/">
          <span className="title">{t('PropertySearch')}</span>
        </Link>
      </li>

      <li className="visible_list dropitem">
        <Link className="list-item" href="/blog">
          <span className="title">{t('Blog')}</span>
        </Link>
      </li>

      <li className="visible_list dropitem">
        <Link className="list-item" href="/contact">
          <span className="title">{t('Contact')}</span>
        </Link>
      </li>
    </ul>
  );
};

export default MainMenu;
