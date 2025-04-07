import React, { useState, useEffect } from "react";
import { Modal, Input, Button, Tabs, Badge } from "antd";
import ReactDOMServer from "react-dom/server";
import { IconBaseProps } from "react-icons";
import { BiSearch } from "react-icons/bi";

// Import all icon packs
import * as Ai from "react-icons/ai";
import * as Bs from "react-icons/bs";
import * as Bi from "react-icons/bi";
import * as Ci from "react-icons/ci";
import * as Di from "react-icons/di";
import * as Fi from "react-icons/fi";
import * as Fc from "react-icons/fc";
import * as Fa from "react-icons/fa";
import * as Fa6 from "react-icons/fa6";
import * as Gi from "react-icons/gi";
import * as Gr from "react-icons/gr";
import * as Hi from "react-icons/hi";
import * as Hi2 from "react-icons/hi2";
import * as Im from "react-icons/im";
import * as Io from "react-icons/io";
import * as Io5 from "react-icons/io5";
import * as Lu from "react-icons/lu";
import * as Md from "react-icons/md";
import * as Pi from "react-icons/pi";
import * as Ri from "react-icons/ri";
import * as Rx from "react-icons/rx";
import * as Si from "react-icons/si";
import * as Sl from "react-icons/sl";
import * as Tb from "react-icons/tb";
import * as Ti from "react-icons/ti";
import * as Tfi from "react-icons/tfi";
import * as Vsc from "react-icons/vsc";
import * as Wi from "react-icons/wi";
import * as Cg from "react-icons/cg";

const { TabPane } = Tabs;

interface IconPickerProps {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (svgString: string, iconName: string, iconType: string) => void;
}

type IconLibrary = {
  [key: string]: any;
  getNames: () => string[];
  render: (iconName: string, props?: IconBaseProps) => React.ReactNode;
};

interface IconResult {
  iconName: string;
  library: string;
}

export const IconPicker: React.FC<IconPickerProps> = ({
  isOpen,
  onClose,
  onSelect,
}) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [activeTab, setActiveTab] = useState("all");
  const [filteredIcons, setFilteredIcons] = useState<IconResult[]>([]);
  const [searchResults, setSearchResults] = useState<{ [key: string]: number }>(
    {}
  );
  const [isLoading, setIsLoading] = useState(false);

  // Define all icon libraries with their prefixes
  const iconLibraries: { [key: string]: IconLibrary } = {
    Ai: {
      ...Ai,
      getNames: () =>
        Object.keys(Ai).filter(
          (name) => typeof Ai[name as keyof typeof Ai] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Ai[
          iconName as keyof typeof Ai
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Bs: {
      ...Bs,
      getNames: () =>
        Object.keys(Bs).filter(
          (name) => typeof Bs[name as keyof typeof Bs] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Bs[
          iconName as keyof typeof Bs
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Bi: {
      ...Bi,
      getNames: () =>
        Object.keys(Bi).filter(
          (name) => typeof Bi[name as keyof typeof Bi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Bi[
          iconName as keyof typeof Bi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Ci: {
      ...Ci,
      getNames: () =>
        Object.keys(Ci).filter(
          (name) => typeof Ci[name as keyof typeof Ci] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Ci[
          iconName as keyof typeof Ci
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Di: {
      ...Di,
      getNames: () =>
        Object.keys(Di).filter(
          (name) => typeof Di[name as keyof typeof Di] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Di[
          iconName as keyof typeof Di
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Fi: {
      ...Fi,
      getNames: () =>
        Object.keys(Fi).filter(
          (name) => typeof Fi[name as keyof typeof Fi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Fi[
          iconName as keyof typeof Fi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Fc: {
      ...Fc,
      getNames: () =>
        Object.keys(Fc).filter(
          (name) => typeof Fc[name as keyof typeof Fc] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Fc[
          iconName as keyof typeof Fc
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Fa: {
      ...Fa,
      getNames: () =>
        Object.keys(Fa).filter(
          (name) => typeof Fa[name as keyof typeof Fa] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Fa[
          iconName as keyof typeof Fa
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Fa6: {
      ...Fa6,
      getNames: () =>
        Object.keys(Fa6).filter(
          (name) => typeof Fa6[name as keyof typeof Fa6] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Fa6[
          iconName as keyof typeof Fa6
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Gi: {
      ...Gi,
      getNames: () =>
        Object.keys(Gi).filter(
          (name) => typeof Gi[name as keyof typeof Gi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Gi[
          iconName as keyof typeof Gi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    // Go: {
    //   ...Go,
    //   getNames: () => Object.keys(Go).filter(name => typeof Go[name as keyof typeof Go] === "function"),
    //   render: (iconName, props = { size: 24 }) => {
    //     const IconComponent = Go[name as keyof typeof Go] as React.FC<IconBaseProps>;
    //     return IconComponent ? <IconComponent {...props} /> : null;
    //   }
    // },
    Gr: {
      ...Gr,
      getNames: () =>
        Object.keys(Gr).filter(
          (name) => typeof Gr[name as keyof typeof Gr] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Gr[
          iconName as keyof typeof Gr
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Hi: {
      ...Hi,
      getNames: () =>
        Object.keys(Hi).filter(
          (name) => typeof Hi[name as keyof typeof Hi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Hi[
          iconName as keyof typeof Hi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Hi2: {
      ...Hi2,
      getNames: () =>
        Object.keys(Hi2).filter(
          (name) => typeof Hi2[name as keyof typeof Hi2] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Hi2[
          iconName as keyof typeof Hi2
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Im: {
      ...Im,
      getNames: () =>
        Object.keys(Im).filter(
          (name) => typeof Im[name as keyof typeof Im] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Im[
          iconName as keyof typeof Im
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Io: {
      ...Io,
      getNames: () =>
        Object.keys(Io).filter(
          (name) => typeof Io[name as keyof typeof Io] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Io[
          iconName as keyof typeof Io
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Io5: {
      ...Io5,
      getNames: () =>
        Object.keys(Io5).filter(
          (name) => typeof Io5[name as keyof typeof Io5] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Io5[
          iconName as keyof typeof Io5
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Lu: {
      ...Lu,
      getNames: () =>
        Object.keys(Lu).filter(
          (name) => typeof Lu[name as keyof typeof Lu] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Lu[
          iconName as keyof typeof Lu
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Md: {
      ...Md,
      getNames: () =>
        Object.keys(Md).filter(
          (name) => typeof Md[name as keyof typeof Md] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Md[
          iconName as keyof typeof Md
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Pi: {
      ...Pi,
      getNames: () =>
        Object.keys(Pi).filter(
          (name) => typeof Pi[name as keyof typeof Pi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Pi[
          iconName as keyof typeof Pi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Ri: {
      ...Ri,
      getNames: () =>
        Object.keys(Ri).filter(
          (name) => typeof Ri[name as keyof typeof Ri] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Ri[
          iconName as keyof typeof Ri
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Rx: {
      ...Rx,
      getNames: () =>
        Object.keys(Rx).filter(
          (name) => typeof Rx[name as keyof typeof Rx] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Rx[
          iconName as keyof typeof Rx
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Si: {
      ...Si,
      getNames: () =>
        Object.keys(Si).filter(
          (name) => typeof Si[name as keyof typeof Si] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Si[
          iconName as keyof typeof Si
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Sl: {
      ...Sl,
      getNames: () =>
        Object.keys(Sl).filter(
          (name) => typeof Sl[name as keyof typeof Sl] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Sl[
          iconName as keyof typeof Sl
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Tb: {
      ...Tb,
      getNames: () =>
        Object.keys(Tb).filter(
          (name) => typeof Tb[name as keyof typeof Tb] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Tb[
          iconName as keyof typeof Tb
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Ti: {
      ...Ti,
      getNames: () =>
        Object.keys(Ti).filter(
          (name) => typeof Ti[name as keyof typeof Ti] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Ti[
          iconName as keyof typeof Ti
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Tfi: {
      ...Tfi,
      getNames: () =>
        Object.keys(Tfi).filter(
          (name) => typeof Tfi[name as keyof typeof Tfi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Tfi[
          iconName as keyof typeof Tfi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Vsc: {
      ...Vsc,
      getNames: () =>
        Object.keys(Vsc).filter(
          (name) => typeof Vsc[name as keyof typeof Vsc] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Vsc[
          iconName as keyof typeof Vsc
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Wi: {
      ...Wi,
      getNames: () =>
        Object.keys(Wi).filter(
          (name) => typeof Wi[name as keyof typeof Wi] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Wi[
          iconName as keyof typeof Wi
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
    Cg: {
      ...Cg,
      getNames: () =>
        Object.keys(Cg).filter(
          (name) => typeof Cg[name as keyof typeof Cg] === "function"
        ),
      render: (iconName, props = { size: 24 }) => {
        const IconComponent = Cg[
          iconName as keyof typeof Cg
        ] as React.FC<IconBaseProps>;
        return IconComponent ? <IconComponent {...props} /> : null;
      },
    },
  };

  // Library display names for tabs
  const libraryDisplayNames: { [key: string]: string } = {
    all: "All Icons",
    Ai: "Ant Design",
    Bs: "Bootstrap",
    Bi: "BoxIcons",
    Ci: "Color Icons",
    Di: "Devicons",
    Fi: "Feather",
    Fc: "Flat Color",
    Fa: "Font Awesome",
    Fa6: "Font Awesome 6",
    Gi: "Game Icons",
    Go: "GitHub Octicons",
    Gr: "Grommet Icons",
    Hi: "Heroicons",
    Hi2: "Heroicons 2",
    Im: "IcoMoon",
    Io: "Ionicons 4",
    Io5: "Ionicons 5",
    Lu: "Lucide",
    Md: "Material Design",
    Pi: "Phosphor Icons",
    Ri: "Remix Icon",
    Rx: "Radix Icons",
    Si: "Simple Icons",
    Sl: "Simple Line",
    Tb: "Tabler",
    Ti: "Typicons",
    Tfi: "ThemifyIcons",
    Vsc: "VS Code",
    Wi: "Weather Icons",
    Cg: "css.gg",
  };

  // Search across all libraries
  const globalSearch = (term: string) => {
    setIsLoading(true);

    // Use setTimeout to prevent UI freezing
    setTimeout(() => {
      const results: IconResult[] = [];
      const countsByLibrary: { [key: string]: number } = {};

      // Search limit per library to prevent too many results
      const searchLimit = 500;
      const resultLimit = 200;

      Object.keys(iconLibraries).forEach((library) => {
        const libraryIcons = iconLibraries[library].getNames();
        const matches = libraryIcons
          .filter((name) => name.toLowerCase().includes(term.toLowerCase()))
          .slice(0, searchLimit);

        matches.forEach((iconName) => {
          results.push({ iconName, library });
        });

        countsByLibrary[library] = matches.length;
      });

      // Sort results to get the best matches first
      results.sort((a, b) => {
        // Exact prefix matches first
        const aStartsWithTerm = a.iconName
          .toLowerCase()
          .startsWith(term.toLowerCase());
        const bStartsWithTerm = b.iconName
          .toLowerCase()
          .startsWith(term.toLowerCase());

        if (aStartsWithTerm && !bStartsWithTerm) return -1;
        if (!aStartsWithTerm && bStartsWithTerm) return 1;

        // Then sort by length (shorter names first)
        return a.iconName.length - b.iconName.length;
      });

      setSearchResults(countsByLibrary);
      setFilteredIcons(results.slice(0, resultLimit));
      setIsLoading(false);
    }, 10);
  };

  // Get icons for a specific library
  const getLibraryIcons = (libraryKey: string, limit: number = 100) => {
    if (!iconLibraries[libraryKey]) return [];

    const icons = iconLibraries[libraryKey]
      .getNames()
      .slice(0, limit)
      .map((iconName) => ({ iconName, library: libraryKey }));

    return icons;
  };

  useEffect(() => {
    if (isOpen) {
      if (activeTab === "all") {
        // Show popular icons from different libraries when no search term
        if (!searchTerm) {
          const popularLibraries = ["Lu", "Md", "Fa", "Bs"];
          const popularIcons: IconResult[] = [];

          popularLibraries.forEach((lib) => {
            popularIcons.push(...getLibraryIcons(lib, 25));
          });

          setFilteredIcons(popularIcons.slice(0, 100));
        } else {
          // Global search
          globalSearch(searchTerm);
        }
      } else {
        // Library-specific search
        const currentLibrary = iconLibraries[activeTab];
        if (!currentLibrary) return;

        const allNames = currentLibrary.getNames();
        let filtered = allNames;

        if (searchTerm) {
          filtered = allNames.filter((name) =>
            name.toLowerCase().includes(searchTerm.toLowerCase())
          );
        }

        setFilteredIcons(
          filtered
            .slice(0, 200)
            .map((iconName) => ({ iconName, library: activeTab }))
        );
      }
    }
  }, [searchTerm, activeTab, isOpen]);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleSelect = (iconName: string, library: string) => {
    const currentLibrary = iconLibraries[library];
    if (!currentLibrary) return;

    // Convert the icon to SVG string
    const svgString = ReactDOMServer.renderToString(
      currentLibrary.render(iconName, { size: 24 })
    );

    onSelect(svgString, iconName, library);
    onClose();
  };

  const handleTabChange = (key: string) => {
    // Modified to keep the search term when changing tabs
    setActiveTab(key);
    // Removed the line: setSearchTerm("");
  };

  const renderIcon = (iconName: string, library: string) => {
    const currentLibrary = iconLibraries[library];
    if (!currentLibrary) return null;

    return currentLibrary.render(iconName);
  };

  return (
    <Modal
      title="Icon Picker"
      open={isOpen}
      onCancel={onClose}
      footer={[
        <Button key="close" onClick={onClose}>
          Cancel
        </Button>,
      ]}
      width={800}
      bodyStyle={{ height: 480 }}
    >
      <div className="mb-4">
        <Input
          placeholder="Search icons across all libraries..."
          value={searchTerm}
          onChange={handleSearch}
          prefix={<BiSearch size={16} />}
          className="w-full"
          allowClear
        />
      </div>

      <Tabs
        defaultActiveKey="all"
        onChange={handleTabChange}
        className="custom-tabs mb-4"
        type="card"
        tabBarGutter={1}
        tabBarStyle={{
          overflowX: "auto", // Allow horizontal scrolling
          whiteSpace: "nowrap", // Prevent wrapping
        }}
        moreIcon={null} // This removes the "more" dropdown button
      >
        <TabPane tab="All Icons" key="all" />
        {Object.keys(iconLibraries).map((library) => (
          <TabPane
            tab={
              searchTerm && searchResults[library] ? (
                <Badge count={searchResults[library]} size="small">
                  {libraryDisplayNames[library] || library}
                </Badge>
              ) : (
                libraryDisplayNames[library] || library
              )
            }
            key={library}
          />
        ))}
      </Tabs>

      <div className="max-h-96 overflow-y-auto">
        {isLoading ? (
          <div className="text-center py-8">
            <div
              className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent align-[-0.125em] motion-reduce:animate-[spin_1.5s_linear_infinite]"
              role="status"
            >
              <span className="!absolute !-m-px !h-px !w-px !overflow-hidden !whitespace-nowrap !border-0 !p-0 ![clip:rect(0,0,0,0)]">
                Loading...
              </span>
            </div>
            <p className="mt-2 text-gray-500">
              Searching across all libraries...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-6 gap-4">
            {filteredIcons.map((icon) => (
              <div
                key={`${icon.library}-${icon.iconName}`}
                onClick={() => handleSelect(icon.iconName, icon.library)}
                className="flex flex-col items-center justify-center p-2 border border-gray-200 rounded cursor-pointer hover:bg-gray-100 transition-colors"
              >
                {renderIcon(icon.iconName, icon.library)}
                <span className="mt-1 text-xs truncate w-full text-center">
                  {icon.iconName}
                </span>
                <span className="text-xs text-gray-500 truncate w-full text-center">
                  {libraryDisplayNames[icon.library] || icon.library}
                </span>
              </div>
            ))}
          </div>
        )}

        {!isLoading && filteredIcons.length === 0 && (
          <div className="text-center py-8 text-gray-500">
            No icons found matching "{searchTerm}"
          </div>
        )}

        {!isLoading &&
          filteredIcons.length >= 100 &&
          searchTerm &&
          activeTab === "all" && (
            <div className="text-center py-4 text-gray-500">
              Showing top results. Refine your search or select a specific
              library tab to see more.
            </div>
          )}
      </div>
    </Modal>
  );
};
