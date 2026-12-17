import { themes } from "../../components/Theme/themes";
import { useRecoilState } from "recoil";
import { themeState } from "../../state/themeState/themeState";
export const useTheme = () => {
  const [theme, setTheme] = useRecoilState(themeState);

  const resolveThemeKey = (company) => {
    const themeKeyByName = {
      "Unisol Services LLP": "Unisol",
      "Surgisol Healthcare Pvt Ltd": "Surgisol",
      "Enviro solution": "Envirosolution",
      "Ignite Sphere": "Ignitesphere",
      Home: "Home",
    };
    return themeKeyByName[company] || company;
  };

  const switchTheme = (company) => {
    const key = resolveThemeKey(company);
    setTheme(themes[key] || themes.Unisol);
  };

  return { theme, switchTheme };
};
